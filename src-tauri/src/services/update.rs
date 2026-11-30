use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::path::PathBuf;
use tokio::io::AsyncWriteExt;

const VERSION_MANIFEST_URL: &str = "https://raw.githubusercontent.com/victorcatto/Capivara-Booster/main/version.json";
const FALLBACK_MANIFEST_URL: &str = "https://github.com/victorcatto/Capivara-Booster/releases/latest/download/version.json";

#[derive(Debug, Clone, Deserialize)]
pub struct VersionManifest {
    pub version: String,
    #[serde(default, rename = "releaseDate")]
    pub release_date: String,
    #[serde(default)]
    pub title: String,
    #[serde(default)]
    pub changelog: String,
    #[serde(default, rename = "installerUrl")]
    pub installer_url: String,
    #[serde(default)]
    pub sha256: String,
    #[serde(default)]
    pub mandatory: bool,
}

pub struct UpdateService;

#[derive(Debug, Clone, serde::Serialize)]
pub struct DownloadOutcome {
    pub bytes_downloaded: u64,
    pub installer_path: String,
    pub launched: bool,
}

impl UpdateService {
    pub fn new() -> Self { Self }

    pub async fn check_for_updates(&self, current_version: &str) -> Result<Option<VersionManifest>, String> {
        let client = reqwest::Client::builder()
            .user_agent("CapivaraBooster-Rust/2.0")
            .timeout(std::time::Duration::from_secs(15))
            .build().map_err(|e| e.to_string())?;
        // Manifesto com fallback: raw.githubusercontent -> API da release latest do GitHub.
        // Motivo: raw pode atrasar o cache ou falhar; a API sempre aponta para a release publicada.
        let response = match client.get(VERSION_MANIFEST_URL).send().await {
            Ok(r) if r.status().is_success() => r,
            _ => client.get(FALLBACK_MANIFEST_URL).send().await.map_err(|e| e.to_string())?,
        };
        if !response.status().is_success() { return Err(format!("manifesto de atualização retornou HTTP {}", response.status())); }
        let manifest: VersionManifest = response.json().await.map_err(|e| e.to_string())?;
        if parse_semver(&manifest.version) > parse_semver(current_version) { Ok(Some(manifest)) } else { Ok(None) }
    }

    pub async fn download_and_apply(&self, manifest: &VersionManifest) -> Result<DownloadOutcome, String> {
        if manifest.installer_url.is_empty() { return Err("URL do instalador ausente no manifesto".into()); }
        let client = reqwest::Client::builder().user_agent("CapivaraBooster-Rust/2.0").build().map_err(|e| e.to_string())?;
        let response = client.get(&manifest.installer_url).send().await.map_err(|e| e.to_string())?;
        if !response.status().is_success() { return Err(format!("download retornou HTTP {}", response.status())); }
        // Instalador sobe para a pasta local de Downloads e eleva na hora:
        // GitHub as vezes bloqueia o download direto em %TEMP% por politicas de SmartScreen.
        let path = std::env::var("USERPROFILE")
            .map(|u| PathBuf::from(u).join("Downloads").join(format!("CapivaraBooster-Setup-v{}.exe", manifest.version)))
            .unwrap_or_else(|_| std::env::temp_dir().join(format!("CapivaraBooster-Setup-v{}.exe", manifest.version)));
        if let Some(parent) = path.parent() { let _ = std::fs::create_dir_all(parent); }
        let mut file = tokio::fs::File::create(&path).await.map_err(|e| e.to_string())?;
        let bytes = response.bytes().await.map_err(|e| e.to_string())?;
        if bytes.len() < 1024 { return Err("instalador baixado é pequeno demais".into()); }
        if !manifest.sha256.is_empty() {
            let actual = hex(&Sha256::digest(&bytes));
            if !actual.eq_ignore_ascii_case(&manifest.sha256) { return Err("SHA-256 do instalador não confere".into()); }
        }
        file.write_all(&bytes).await.map_err(|e| e.to_string())?;
        file.flush().await.map_err(|e| e.to_string())?;
        let launched = launch_elevated(&path)?;
        Ok(DownloadOutcome { bytes_downloaded: bytes.len() as u64, installer_path: path.display().to_string(), launched })
    }
}

#[cfg(windows)]
fn launch_elevated(path: &PathBuf) -> Result<bool, String> {
    std::process::Command::new("powershell.exe")
        .args(["-NoProfile", "-NonInteractive", "-Command", &format!("Start-Process -FilePath '{}' -Verb RunAs -ArgumentList '/S'", ps_quote(&path.display().to_string()))])
        .spawn().map(|_| true).map_err(|e| e.to_string())
}

#[cfg(not(windows))]
fn launch_elevated(_path: &PathBuf) -> Result<bool, String> { Err("atualização automática só é suportada no Windows".into()) }

fn ps_quote(value: &str) -> String { value.replace('\'', "''") }
fn hex(bytes: &[u8]) -> String { bytes.iter().map(|b| format!("{b:02x}")).collect() }
fn parse_semver(v: &str) -> (u32, u32, u32) {
    let base = v.trim().trim_start_matches(['v', 'V']).split(['-', '+']).next().unwrap_or("0");
    let parts: Vec<&str> = base.split('.').collect();
    (parts.first().and_then(|s| s.parse().ok()).unwrap_or(0), parts.get(1).and_then(|s| s.parse().ok()).unwrap_or(0), parts.get(2).and_then(|s| s.parse().ok()).unwrap_or(0))
}
