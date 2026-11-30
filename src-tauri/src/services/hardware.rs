use serde::Serialize;
use crate::services::process_executor::ProcessExecutor;

#[derive(Debug, Clone, Serialize)]
pub struct HardwareProfile {
    pub motherboard_vendor: String,
    pub motherboard_product: String,
    pub bios_vendor: String,
    pub bios_version: String,
    pub cpu_name: String,
    pub cpu_physical_cores: u32,
    pub cpu_logical_cores: u32,
    pub cpu_has_smt: bool,
    pub cpu_is_hybrid: bool,
    pub gpu_names: Vec<String>,
    pub gpu_vendor: String,
    pub gpu_architecture: String,
    pub gpu_vram_mb: u64,
    pub ram_gb: u64,
    pub storage_type: String,
    pub os_name: String,
    pub os_build: String,
}

pub struct HardwareService;

impl HardwareService {
    pub fn new() -> Self { Self }

    /// Perfil dinâmico completo de hardware (v3.0.0):
    /// Consolida placa-mãe, BIOS, topologia de CPU, arquitetura/VRAM de GPU e tipo de disco.
    pub async fn profile(&self, executor: &ProcessExecutor) -> Result<HardwareProfile, String> {
        let script = r#"
$bb = Get-CimInstance Win32_BaseBoard | Select-Object -First 1
$bios = Get-CimInstance Win32_BIOS | Select-Object -First 1
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$gpus = Get-CimInstance Win32_VideoController
$cs = Get-CimInstance Win32_ComputerSystem | Select-Object -First 1
$os = Get-CimInstance Win32_OperatingSystem | Select-Object -First 1
$disk = Get-PhysicalDisk -ErrorAction SilentlyContinue | Sort-Object Size -Descending | Select-Object -First 1

$gpuNames = ($gpus | ForEach-Object { $_.Name }) -join ';;'
$vramMax = ($gpus | Measure-Object -Property AdapterRAM -Maximum).Maximum
$vramMb = if ($vramMax) { [math]::Round($vramMax / 1MB, 0) } else { 0 }
$ramGb = [math]::Round($cs.TotalPhysicalMemory / 1GB, 0)
$bus = if ($disk) { "$($disk.BusType)|$($disk.MediaType)" } else { "Unknown|Unknown" }

Write-Output "BB|$($bb.Manufacturer)|$($bb.Product)"
Write-Output "BIOS|$($bios.Manufacturer)|$($bios.SMBIOSBIOSVersion)"
Write-Output "CPU|$($cpu.Name)|$($cpu.NumberOfCores)|$($cpu.NumberOfLogicalProcessors)"
Write-Output "GPU|$gpuNames|$vramMb"
Write-Output "RAM|$ramGb"
Write-Output "DISK|$bus"
Write-Output "OS|$($os.Caption)|$($os.BuildNumber)"
"#;
        let out = executor.execute_powershell(script).await;

        let mut mb_vendor = "Desconhecido".to_string();
        let mut mb_product = "Desconhecido".to_string();
        let mut bios_vendor = "Desconhecido".to_string();
        let mut bios_version = String::new();
        let mut cpu_name = String::new();
        let mut cpu_phys: u32 = 0;
        let mut cpu_log: u32 = 0;
        let mut gpu_names: Vec<String> = Vec::new();
        let mut gpu_vram_mb: u64 = 0;
        let mut ram_gb: u64 = 0;
        let mut storage_type = "Unknown".to_string();
        let mut os_name = "Windows".to_string();
        let mut os_build = String::new();

        for line in out.stdout.lines() {
            let parts: Vec<&str> = line.trim().split('|').collect();
            match parts.first().copied() {
                Some("BB") => {
                    mb_vendor = parts.get(1).unwrap_or(&"").trim().to_string();
                    mb_product = parts.get(2).unwrap_or(&"").trim().to_string();
                }
                Some("BIOS") => {
                    bios_vendor = parts.get(1).unwrap_or(&"").trim().to_string();
                    bios_version = parts.get(2).unwrap_or(&"").trim().to_string();
                }
                Some("CPU") => {
                    cpu_name = parts.get(1).unwrap_or(&"").trim().to_string();
                    cpu_phys = parts.get(2).and_then(|s| s.trim().parse().ok()).unwrap_or(0);
                    cpu_log = parts.get(3).and_then(|s| s.trim().parse().ok()).unwrap_or(0);
                }
                Some("GPU") => {
                    let raw = parts.get(1).unwrap_or(&"");
                    gpu_names = raw
                        .split(";;")
                        .map(|s| s.trim().to_string())
                        .filter(|s| !s.is_empty())
                        .collect();
                    gpu_vram_mb = parts.get(2).and_then(|s| s.trim().parse().ok()).unwrap_or(0);
                }
                Some("RAM") => {
                    ram_gb = parts.get(1).and_then(|s| s.trim().parse().ok()).unwrap_or(0);
                }
                Some("DISK") => {
                    let bus = parts.get(1).unwrap_or(&"").to_ascii_uppercase();
                    let media = parts.get(2).unwrap_or(&"").to_ascii_uppercase();
                    storage_type = if bus.contains("NVME") {
                        "NVMe".into()
                    } else if media.contains("SSD") {
                        "SSD".into()
                    } else if media.contains("HDD") {
                        "HDD".into()
                    } else {
                        "SSD/Unknown".into()
                    };
                }
                Some("OS") => {
                    os_name = parts.get(1).unwrap_or(&"Windows").trim().to_string();
                    os_build = parts.get(2).unwrap_or(&"").trim().to_string();
                }
                _ => {}
            }
        }

        let cpu_has_smt = cpu_log > cpu_phys && cpu_phys > 0;
        let cpu_is_hybrid = detect_hybrid_cpu(&cpu_name, cpu_phys, cpu_log);
        let primary_gpu = gpu_names.first().map(String::as_str).unwrap_or("");
        let (gpu_vendor, gpu_architecture) = classify_gpu(primary_gpu);

        Ok(HardwareProfile {
            motherboard_vendor: mb_vendor,
            motherboard_product: mb_product,
            bios_vendor,
            bios_version,
            cpu_name,
            cpu_physical_cores: cpu_phys,
            cpu_logical_cores: cpu_log,
            cpu_has_smt,
            cpu_is_hybrid,
            gpu_names,
            gpu_vendor,
            gpu_architecture,
            gpu_vram_mb,
            ram_gb,
            storage_type,
            os_name,
            os_build,
        })
    }

    pub fn support_url(&self, profile: &HardwareProfile) -> Option<(String, String)> {
        let vendor = profile.motherboard_vendor.to_lowercase();
        let product = profile.motherboard_product.trim();
        let base: Option<(&str, &str)> = if vendor.contains("asus") {
            Some(("ASUS", "https://www.asus.com/supportonly/"))
        } else if vendor.contains("gigabyte") {
            Some(("Gigabyte", "https://www.gigabyte.com/Motherboard/"))
        } else if vendor.contains("msi") {
            Some(("MSI", "https://www.msi.com/search?query="))
        } else if vendor.contains("asrock") {
            Some(("ASRock", "https://www.asrock.com/support/"))
        } else {
            None
        };
        base.map(|(name, url)| {
            let slug = product.to_uppercase().replace(' ', "-").replace('/', "-");
            (name.to_string(), format!("{url}{slug}"))
        })
    }
}

pub fn detect_hybrid_cpu(name: &str, phys: u32, log: u32) -> bool {
    let lower = name.to_ascii_lowercase();
    if lower.contains("intel") {
        // Intel 12th/13th/14th/Core Ultra: P-cores com HT + E-cores sem HT (log < 2 * phys && log > phys)
        if phys > 0 && log > phys && log < phys * 2 {
            return true;
        }
        for gen_marker in ["12", "13", "14", "ultra"] {
            if lower.contains(&format!("-{gen_marker}")) || lower.contains(&format!(" {gen_marker}")) {
                return true;
            }
        }
    }
    false
}

pub fn classify_gpu(name: &str) -> (String, String) {
    let lower = name.to_ascii_lowercase();
    if lower.contains("nvidia") || lower.contains("geforce") || lower.contains("rtx") || lower.contains("gtx") {
        let arch = if lower.contains("rtx 50") {
            "Blackwell (RTX 50)"
        } else if lower.contains("rtx 40") {
            "Ada Lovelace (RTX 40)"
        } else if lower.contains("rtx 30") {
            "Ampere (RTX 30)"
        } else if lower.contains("rtx 20") || lower.contains("gtx 16") {
            "Turing (RTX 20 / GTX 16)"
        } else if lower.contains("gtx 10") {
            "Pascal (GTX 10)"
        } else {
            "NVIDIA GeForce"
        };
        return ("NVIDIA".into(), arch.into());
    }
    if lower.contains("amd") || lower.contains("radeon") {
        let arch = if lower.contains("rx 7") || lower.contains("rx 8") || lower.contains("rx 9") {
            "AMD RDNA 3/4"
        } else if lower.contains("rx 6") {
            "AMD RDNA 2"
        } else if lower.contains("rx 5") {
            "AMD RDNA"
        } else {
            "AMD Radeon"
        };
        return ("AMD".into(), arch.into());
    }
    if lower.contains("intel") && (lower.contains("arc") || lower.contains("iris") || lower.contains("uhd")) {
        let arch = if lower.contains("arc") { "Intel Arc (Xe)" } else { "Intel Integrated" };
        return ("Intel".into(), arch.into());
    }
    ("Unknown".into(), "Generic GPU".into())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn classifies_gpus_and_hybrid_cpus() {
        assert_eq!(classify_gpu("NVIDIA GeForce RTX 4070 SUPER"), ("NVIDIA".into(), "Ada Lovelace (RTX 40)".into()));
        assert_eq!(classify_gpu("AMD Radeon RX 7800 XT"), ("AMD".into(), "AMD RDNA 3/4".into()));
        assert!(detect_hybrid_cpu("13th Gen Intel(R) Core(TM) i7-13700K", 16, 24));
        assert!(!detect_hybrid_cpu("AMD Ryzen 7 7800X3D 8-Core Processor", 8, 16));
    }
}
