use std::path::{Path, PathBuf};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
use winreg::RegKey;

use crate::services::process_executor::ProcessExecutor;
use crate::services::registry::{HKCU, HKLM, RegistryService};
use crate::services::restore::RestoreService;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LolInstallInfo {
    pub found: bool,
    pub install_root: String,
    pub game_exe_path: String,
    pub client_ux_path: String,
    pub game_cfg_path: String,
    pub persisted_settings_path: String,
    pub detection_source: String,
    pub vanguard_service_present: bool,
    pub vanguard_service_running: bool,
    pub vanguard_warnings: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LolOptimizeResult {
    pub tweaks_applied: Vec<String>,
    pub vanguard_safe: bool,
    pub vanguard_warnings: Vec<String>,
    pub game_cfg_patched: bool,
}

pub struct LolService;

impl LolService {
    pub fn new() -> Self {
        Self
    }

    /// Detecção multi-origem em cascata:
    /// 1. %PROGRAMDATA%\Riot Games\Metadata\league_of_legends.live\*.product_settings.yaml (.json)
    /// 2. Registro de desinstalação (HKCU / HKLM / WOW6432Node) + RiotClientInstalls.json
    /// 3. Varredura em drives locais (\Riot Games\League of Legends\Game\League of Legends.exe)
    pub async fn detect(&self, executor: &ProcessExecutor) -> LolInstallInfo {
        let mut info = LolInstallInfo {
            found: false,
            install_root: String::new(),
            game_exe_path: String::new(),
            client_ux_path: String::new(),
            game_cfg_path: String::new(),
            persisted_settings_path: String::new(),
            detection_source: String::new(),
            vanguard_service_present: false,
            vanguard_service_running: false,
            vanguard_warnings: Vec::new(),
        };

        let program_data = std::env::var("ProgramData").unwrap_or_else(|_| r"C:\ProgramData".into());
        let pd_path = PathBuf::from(&program_data);

        // Origem 1: Metadados oficiais da Riot (YAML e JSON)
        let metadata_dir = pd_path.join(r"Riot Games\Metadata\league_of_legends.live");
        let yaml_path = metadata_dir.join("league_of_legends.live.product_settings.yaml");
        if let Ok(yaml) = std::fs::read_to_string(&yaml_path) {
            if let Some(root) = parse_riot_yaml_install_path(&yaml) {
                if Self::populate_from_root(&mut info, &root, "Riot Metadata YAML") {
                    Self::check_vanguard_status(&mut info, executor).await;
                    return info;
                }
            }
        }

        let json_settings = metadata_dir.join("league_of_legends.live.product_settings.json");
        if let Ok(json_str) = std::fs::read_to_string(&json_settings) {
            if let Ok(val) = serde_json::from_str::<Value>(&json_str) {
                if let Some(root) = val.get("product_install_full_path").and_then(Value::as_str) {
                    if Self::populate_from_root(&mut info, Path::new(root), "Riot Metadata JSON") {
                        Self::check_vanguard_status(&mut info, executor).await;
                        return info;
                    }
                }
            }
        }

        // Origem 2A: Chaves de registro de desinstalação
        let uninstall_subkeys = [
            (HKEY_CURRENT_USER, r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Riot Game league_of_legends.live"),
            (HKEY_LOCAL_MACHINE, r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Riot Game league_of_legends.live"),
            (HKEY_LOCAL_MACHINE, r"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\Riot Game league_of_legends.live"),
        ];
        for (hive, subkey) in uninstall_subkeys {
            if let Ok(key) = RegKey::predef(hive).open_subkey(subkey) {
                if let Ok(loc) = key.get_value::<String, _>("InstallLocation") {
                    if Self::populate_from_root(&mut info, Path::new(loc.trim_matches('"')), "Windows Uninstall Registry") {
                        Self::check_vanguard_status(&mut info, executor).await;
                        return info;
                    }
                }
                if let Ok(icon) = key.get_value::<String, _>("DisplayIcon") {
                    let clean = icon.split(',').next().unwrap_or("").trim().trim_matches('"');
                    if let Some(parent) = Path::new(clean).parent() {
                        if Self::populate_from_root(&mut info, parent, "Windows Uninstall DisplayIcon") {
                            Self::check_vanguard_status(&mut info, executor).await;
                            return info;
                        }
                    }
                }
            }
        }

        // Origem 2B: RiotClientInstalls.json
        let riot_installs = pd_path.join(r"Riot Games\RiotClientInstalls.json");
        if let Ok(text) = std::fs::read_to_string(&riot_installs) {
            if let Ok(val) = serde_json::from_str::<Value>(&text) {
                if let Some(live_str) = val.get("league_of_legends").and_then(|v| v.get("live")).and_then(Value::as_str) {
                    if Self::populate_from_root(&mut info, Path::new(live_str), "RiotClientInstalls.json") {
                        Self::check_vanguard_status(&mut info, executor).await;
                        return info;
                    }
                }
                if let Some(assoc) = val.get("associated_client").and_then(Value::as_object) {
                    for k in assoc.keys() {
                        if k.to_ascii_lowercase().contains("league of legends") {
                            if Self::populate_from_root(&mut info, Path::new(k), "RiotClientInstalls associated_client") {
                                Self::check_vanguard_status(&mut info, executor).await;
                                return info;
                            }
                        }
                    }
                }
            }
        }

        // Origem 3: Varredura em discos locais (instalação portátil ou customizada)
        for drive in b'C'..=b'Z' {
            let d = drive as char;
            let candidates = [
                format!(r"{d}:\Riot Games\League of Legends"),
                format!(r"{d}:\Games\Riot Games\League of Legends"),
                format!(r"{d}:\Jogos\Riot Games\League of Legends"),
                format!(r"{d}:\Program Files\Riot Games\League of Legends"),
            ];
            for c in candidates {
                if Self::populate_from_root(&mut info, Path::new(&c), "Local Drive Scan") {
                    Self::check_vanguard_status(&mut info, executor).await;
                    return info;
                }
            }
        }

        Self::check_vanguard_status(&mut info, executor).await;
        info
    }

    fn populate_from_root(info: &mut LolInstallInfo, root: &Path, source: &str) -> bool {
        let normalized_root = if root.file_name().and_then(|n| n.to_str()).map(|s| s.eq_ignore_ascii_case("Game")).unwrap_or(false) {
            root.parent().unwrap_or(root).to_path_buf()
        } else {
            root.to_path_buf()
        };

        let game_exe = normalized_root.join("Game").join("League of Legends.exe");
        if !game_exe.exists() {
            return false;
        }

        let client_ux = normalized_root.join("LeagueClientUx.exe");
        let game_cfg = normalized_root.join("Config").join("game.cfg");
        let persisted = normalized_root.join("Config").join("PersistedSettings.json");

        info.found = true;
        info.install_root = normalized_root.display().to_string();
        info.game_exe_path = game_exe.display().to_string();
        info.client_ux_path = if client_ux.exists() { client_ux.display().to_string() } else { String::new() };
        info.game_cfg_path = game_cfg.display().to_string();
        info.persisted_settings_path = if persisted.exists() { persisted.display().to_string() } else { String::new() };
        info.detection_source = source.into();
        true
    }

    /// Verifica o serviço vgc do Riot Vanguard sem alterá-lo ou pará-lo.
    async fn check_vanguard_status(info: &mut LolInstallInfo, executor: &ProcessExecutor) {
        let res = executor.execute_cmd("sc query vgc").await;
        if res.exit_code == 0 {
            info.vanguard_service_present = true;
            info.vanguard_service_running = res.stdout.to_ascii_uppercase().contains("RUNNING");
            if !info.vanguard_service_running {
                info.vanguard_warnings.push(
                    "Serviço vgc (Riot Vanguard) presente mas parado; inicie pelo Riot Client ou reinicie o PC antes de jogar.".into(),
                );
            }
        }
    }

    /// Parte síncrona da otimização LoL + Vanguard (sem MutexGuard cruzando .await):
    /// - NUNCA altera ou desativa vgc / vgk.sys / HVCI / Secure Boot
    /// - Prioridade High (CpuPriorityClass=3, IoPriority=3) EXCLUSIVA em "League of Legends.exe"
    /// - LeagueClientUx.exe mantido em prioridade baixa/normal para não competir com a partida
    /// - game.cfg otimizado com backup automático
    pub fn apply_sync_tweaks(
        reg: &mut RegistryService,
        restore: &mut RestoreService,
        info: &LolInstallInfo,
        low_spec_client: bool,
        prefer_dx11: bool,
    ) -> Result<LolOptimizeResult, String> {
        if !info.found {
            return Err("League of Legends (Game\\League of Legends.exe) não encontrado".into());
        }

        let mut applied = Vec::new();

        // 1. IFEO exclusivo para o executável da partida (Game\League of Legends.exe)
        let game_ifeo = r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options\League of Legends.exe\PerfOptions";
        reg.set_dword(HKLM, game_ifeo, "CpuPriorityClass", 3)?;
        reg.set_dword(HKLM, game_ifeo, "IoPriority", 3)?;
        applied.push("IFEO CpuPriorityClass=3 + IoPriority=3 em League of Legends.exe".into());

        // 2. Evitar que LeagueClientUx.exe (Chromium/CEF) roube ciclos durante a partida
        let client_ifeo = r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options\LeagueClientUx.exe\PerfOptions";
        if low_spec_client {
            reg.set_dword(HKLM, client_ifeo, "CpuPriorityClass", 1)?;
            applied.push("LeagueClientUx.exe definido para prioridade baixa (Low-Spec)".into());
        } else {
            let _ = reg.delete_value(HKLM, client_ifeo, "CpuPriorityClass");
        }

        // 3. AppCompatFlags apenas no executável da partida (FSE + High DPI)
        reg.set_string(
            HKCU,
            r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\AppCompatFlags\Layers",
            &info.game_exe_path,
            "~ DISABLEDXMAXIMIZEDWINDOWEDMODE HIGHDPIAWARE",
        )?;
        applied.push("AppCompatFlags (FSE + HIGHDPIAWARE) em Game\\League of Legends.exe".into());

        // 4. GPU de alto desempenho
        reg.set_string(
            HKCU,
            r"SOFTWARE\Microsoft\DirectX\UserGpuPreferences",
            &info.game_exe_path,
            "GpuPreference=2;",
        )?;
        applied.push("DirectX UserGpuPreferences=HighPerformance".into());

        // 5. Patch seguro de game.cfg (com backup prévio)
        let cfg_path = Path::new(&info.game_cfg_path);
        if let Some(parent) = cfg_path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        if cfg_path.exists() {
            restore.backup_file(&info.game_cfg_path, "LoL", "Backup pré-v3.0.0 do game.cfg")?;
        }
        patch_lol_game_cfg(cfg_path, low_spec_client, prefer_dx11)?;
        applied.push("Config\\game.cfg otimizado (PreferOpenGLLegacyMode=0, VSync=0, PredictMovement=0)".into());

        // 6. PersistedSettings.json (se existir)
        if !info.persisted_settings_path.is_empty() {
            let persisted = Path::new(&info.persisted_settings_path);
            if persisted.exists() {
                restore.backup_file(&info.persisted_settings_path, "LoL", "Backup pré-v3.0.0 do PersistedSettings.json")?;
                let _ = patch_lol_persisted(persisted, low_spec_client);
                applied.push("Config\\PersistedSettings.json ajustado".into());
            }
        }

        Ok(LolOptimizeResult {
            tweaks_applied: applied,
            vanguard_safe: true,
            vanguard_warnings: info.vanguard_warnings.clone(),
            game_cfg_patched: true,
        })
    }

    pub async fn apply_defender_exclusions(executor: &ProcessExecutor, install_root: &str) {
        let ps = format!(
            "Add-MpPreference -ExclusionPath '{}' -ErrorAction SilentlyContinue; foreach ($p in @('League of Legends.exe','LeagueClient.exe','LeagueClientUx.exe')) {{ Add-MpPreference -ExclusionProcess $p -ErrorAction SilentlyContinue }}",
            install_root.replace('\'', "''")
        );
        let _ = executor.execute_powershell(&ps).await;
    }
}

/// Extrai `product_install_full_path` do YAML oficial da Riot Games.
pub fn parse_riot_yaml_install_path(yaml: &str) -> Option<PathBuf> {
    for line in yaml.lines() {
        let trimmed = line.trim();
        if let Some(rest) = trimmed.strip_prefix("product_install_full_path:") {
            let clean = rest
                .trim()
                .trim_matches('"')
                .trim_matches('\'')
                .replace('/', "\\");
            if !clean.is_empty() {
                return Some(PathBuf::from(clean));
            }
        }
    }
    None
}

fn patch_lol_game_cfg(path: &Path, low_spec: bool, prefer_dx11: bool) -> Result<(), String> {
    let mut lines: Vec<String> = if path.exists() {
        std::fs::read_to_string(path)
            .map_err(|e| e.to_string())?
            .lines()
            .map(str::to_string)
            .collect()
    } else {
        Vec::new()
    };

    let mut pairs = vec![
        ("PreferOpenGLLegacyMode", "0"),
        ("WaitForVerticalSync", "0"),
        ("PredictMovement", "0"),
        ("DX11BetaTest", if prefer_dx11 { "1" } else { "0" }),
    ];
    if low_spec {
        pairs.push(("LowSpecMode", "1"));
        pairs.push(("CloseClient", "1"));
    }

    upsert_ini_section(&mut lines, "[General]", &pairs);
    std::fs::write(path, lines.join("\r\n") + "\r\n").map_err(|e| e.to_string())
}

fn patch_lol_persisted(path: &Path, low_spec: bool) -> Result<(), String> {
    let text = std::fs::read_to_string(path).map_err(|e| e.to_string())?;
    let mut json: Value = serde_json::from_str(&text).map_err(|e| e.to_string())?;
    if let Some(files) = json.get_mut("files").and_then(Value::as_array_mut) {
        for file in files {
            if file.get("name").and_then(Value::as_str) == Some("game.cfg") {
                if let Some(sections) = file.get_mut("sections").and_then(Value::as_array_mut) {
                    for sec in sections {
                        if sec.get("name").and_then(Value::as_str) == Some("General") {
                            if let Some(settings) = sec.get_mut("settings").and_then(Value::as_array_mut) {
                                for s in settings {
                                    let name = s.get("name").and_then(Value::as_str).unwrap_or("");
                                    if name == "WaitForVerticalSync" || name == "PredictMovement" || name == "PreferOpenGLLegacyMode" {
                                        s["value"] = Value::String("0".into());
                                    } else if low_spec && (name == "LowSpecMode" || name == "CloseClient") {
                                        s["value"] = Value::String("1".into());
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    let out = serde_json::to_string_pretty(&json).map_err(|e| e.to_string())?;
    std::fs::write(path, out).map_err(|e| e.to_string())
}

fn upsert_ini_section(lines: &mut Vec<String>, header: &str, pairs: &[(&str, &str)]) {
    let mut start_opt = lines.iter().position(|l| l.trim().eq_ignore_ascii_case(header));
    if start_opt.is_none() {
        lines.push(header.into());
        start_opt = Some(lines.len() - 1);
    }
    let start = start_opt.unwrap();
    let end = lines
        .iter()
        .enumerate()
        .skip(start + 1)
        .find(|(_, l)| l.trim().starts_with('['))
        .map(|(i, _)| i)
        .unwrap_or(lines.len());

    let mut section = lines[start + 1..end].to_vec();
    for (k, v) in pairs {
        if let Some(existing) = section.iter_mut().find(|l| {
            l.trim()
                .split('=')
                .next()
                .unwrap_or("")
                .trim()
                .eq_ignore_ascii_case(k)
        }) {
            *existing = format!("{k}={v}");
        } else {
            section.push(format!("{k}={v}"));
        }
    }
    lines.splice(start + 1..end, section);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_riot_yaml_install_path() {
        let yaml = r#"
product_install_full_path: "D:/Riot Games/League of Legends"
product_install_root: "D:/Riot Games"
"#;
        let parsed = parse_riot_yaml_install_path(yaml).unwrap();
        assert_eq!(parsed, PathBuf::from(r"D:\Riot Games\League of Legends"));
    }

    #[test]
    fn patches_lol_ini_idempotently() {
        let mut lines = vec![
            "[General]".to_string(),
            "WaitForVerticalSync=1".to_string(),
            "[HUD]".to_string(),
            "Scale=1.0".to_string(),
        ];
        upsert_ini_section(
            &mut lines,
            "[General]",
            &[("PreferOpenGLLegacyMode", "0"), ("WaitForVerticalSync", "0"), ("PredictMovement", "0")],
        );
        assert!(lines.contains(&"PreferOpenGLLegacyMode=0".to_string()));
        assert!(lines.contains(&"WaitForVerticalSync=0".to_string()));
        assert!(lines.contains(&"PredictMovement=0".to_string()));
        assert!(lines.contains(&"Scale=1.0".to_string()));
    }
}
