use serde::{Deserialize, Serialize};
use semver::Version;
use sha2::{Digest, Sha256};
use std::path::{Path, PathBuf};
use tokio::io::AsyncWriteExt;
use tokio::time::{timeout, Duration};

const VERSION_MANIFEST_URL: &str = "https://raw.githubusercontent.com/victorcatto/Capivara-Booster/main/version.json";
const RELEASE_MANIFEST_URL: &str = "https://github.com/victorcatto/Capivara-Booster/releases/latest/download/version.json";
const MAX_MANIFEST_BYTES: usize = 256 * 1024;
const MAX_INSTALLER_BYTES: u64 = 512 * 1024 * 1024;
const MIN_INSTALLER_BYTES: u64 = 1024 * 1024;

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VersionManifest {
    pub version: String,
    pub release_date: String,
    pub title: String,
    pub changelog: String,
    pub installer_url: String,
    pub sha256: String,
    pub mandatory: bool,
}

pub struct UpdateService;

#[derive(Serialize)]
pub struct DownloadOutcome {
    pub bytes_downloaded: u64,
    pub installer_path: String,
    pub launched: bool,
}

impl UpdateService {
    pub fn new() -> Self { Self }

    pub async fn check_for_updates(&self, current_version: &str) -> Result<Option<VersionManifest>, String> {
        let current = parse_version(current_version)?;
        let client = reqwest::Client::builder()
            .user_agent("CapivaraBooster-Updater/3")
            .timeout(Duration::from_secs(20))
            .build()
            .map_err(|e| format!("não foi possível preparar a conexão de atualização: {e}"))?;

        let mut valid = Vec::new();
        let mut errors = Vec::new();
        for url in [RELEASE_MANIFEST_URL, VERSION_MANIFEST_URL] {
            match fetch_manifest(&client, url).await {
                Ok(manifest) => valid.push(manifest),
                Err(error) => errors.push(error),
            }
        }
        let Some(manifest) = valid.into_iter().max_by(|a, b| {
            parse_version(&a.version).unwrap().cmp(&parse_version(&b.version).unwrap())
        }) else {
            return Err(format!("não foi possível validar os manifestos de atualização: {}", errors.join("; ")));
        };

        if parse_version(&manifest.version)? > current { Ok(Some(manifest)) } else { Ok(None) }
    }

    pub async fn download_only(&self, manifest: &VersionManifest) -> Result<DownloadOutcome, String> {
        validate_manifest(manifest)?;
        let downloads = dirs_downloads().ok_or("não foi possível localizar a pasta Downloads")?;
        tokio::fs::create_dir_all(&downloads).await
            .map_err(|e| format!("não foi possível preparar a pasta Downloads: {e}"))?;
        let final_path = downloads.join(format!("CapivaraBooster-Setup-v{}.exe", manifest.version));
        if let Some(existing_size) = verify_existing_file(&final_path, &manifest.sha256).await {
            return Ok(DownloadOutcome {
                bytes_downloaded: existing_size,
                installer_path: final_path.display().to_string(),
                launched: false,
            });
        }

        let client = reqwest::Client::builder()
            .user_agent("CapivaraBooster-Updater/3")
            .connect_timeout(Duration::from_secs(15))
            .timeout(Duration::from_secs(180))
            .build()
            .map_err(|e| format!("não foi possível preparar o download: {e}"))?;
        let mut response = client.get(&manifest.installer_url).send().await
            .map_err(|e| format!("falha ao conectar para baixar a atualização: {e}"))?;
        if !response.status().is_success() {
            return Err(format!("o servidor recusou o download (HTTP {})", response.status()));
        }
        if response.url().scheme() != "https" || !matches!(response.url().host_str(), Some("github.com" | "objects.githubusercontent.com" | "release-assets.githubusercontent.com")) {
            return Err("o download foi redirecionado para um servidor não autorizado".into());
        }
        if let Some(size) = response.content_length() {
            if !(MIN_INSTALLER_BYTES..=MAX_INSTALLER_BYTES).contains(&size) {
                return Err("o tamanho informado para o instalador é inválido".into());
            }
        }

        let install_id = uuid::Uuid::new_v4();
        let temp_path = downloads.join(format!("CapivaraBooster-Setup-v{}-{install_id}.part", manifest.version));
        let mut file = tokio::fs::OpenOptions::new().write(true).create_new(true).open(&temp_path).await
            .map_err(|e| format!("não foi possível criar o arquivo temporário do instalador: {e}"))?;
        let bytes_downloaded = match stream_and_verify(&mut response, &mut file, &manifest.sha256).await {
            Ok(size) => size,
            Err(error) => {
                drop(file);
                let _ = tokio::fs::remove_file(&temp_path).await;
                return Err(error);
            }
        };
        if let Err(error) = file.flush().await {
            drop(file);
            let _ = tokio::fs::remove_file(&temp_path).await;
            return Err(format!("não foi possível finalizar o instalador: {error}"));
        }
        if let Err(error) = file.sync_all().await {
            drop(file);
            let _ = tokio::fs::remove_file(&temp_path).await;
            return Err(format!("não foi possível gravar o instalador com segurança: {error}"));
        }
        drop(file);

        tokio::fs::rename(&temp_path, &final_path).await
            .map_err(|e| {
                let _ = std::fs::remove_file(&temp_path);
                format!("não foi possível concluir o arquivo do instalador: {e}")
            })?;
        Ok(DownloadOutcome { bytes_downloaded, installer_path: final_path.display().to_string(), launched: false })
    }

    pub async fn download_and_apply(&self, manifest: &VersionManifest) -> Result<DownloadOutcome, String> {
        let outcome = self.download_only(manifest).await?;
        let final_path = PathBuf::from(&outcome.installer_path);
        let launched = launch_elevated(&final_path).await.map_err(|e| {
            format!("{e}. O instalador validado continua disponível em {}", final_path.display())
        })?;
        Ok(DownloadOutcome { bytes_downloaded: outcome.bytes_downloaded, installer_path: outcome.installer_path, launched })
    }
}

async fn fetch_manifest(client: &reqwest::Client, url: &str) -> Result<VersionManifest, String> {
    let response = client.get(url).send().await.map_err(|e| format!("{url}: {e}"))?;
    if !response.status().is_success() { return Err(format!("{url}: HTTP {}", response.status())); }
    if response.content_length().is_some_and(|n| n > MAX_MANIFEST_BYTES as u64) {
        return Err(format!("{url}: manifesto grande demais"));
    }
    let mut response = response;
    let mut bytes = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|e| format!("{url}: manifesto incompleto: {e}"))? {
        if bytes.len().saturating_add(chunk.len()) > MAX_MANIFEST_BYTES {
            return Err(format!("{url}: manifesto grande demais"));
        }
        bytes.extend_from_slice(&chunk);
    }
    if bytes.is_empty() { return Err(format!("{url}: manifesto vazio")); }
    let manifest: VersionManifest = serde_json::from_slice(&bytes)
        .map_err(|e| format!("{url}: manifesto inválido: {e}"))?;
    validate_manifest(&manifest)?;
    Ok(manifest)
}

fn validate_manifest(manifest: &VersionManifest) -> Result<(), String> {
    parse_version(&manifest.version)?;
    if manifest.sha256.len() != 64 || !manifest.sha256.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err("o manifesto não contém um SHA-256 válido".into());
    }
    let expected_path = format!(
        "/victorcatto/Capivara-Booster/releases/download/v{}/CapivaraBooster-Setup-v{}.exe",
        manifest.version, manifest.version
    );
    let url = reqwest::Url::parse(&manifest.installer_url)
        .map_err(|_| "a URL do instalador no manifesto é inválida")?;
    if url.scheme() != "https" || url.host_str() != Some("github.com") || url.port().is_some() || url.path() != expected_path || url.query().is_some() || url.fragment().is_some() {
        return Err("a URL do instalador não corresponde à release oficial esperada".into());
    }
    Ok(())
}

fn parse_version(value: &str) -> Result<Version, String> {
    let normalized = value.strip_prefix('v').or_else(|| value.strip_prefix('V')).unwrap_or(value);
    Version::parse(normalized).map_err(|_| format!("versão inválida no manifesto: {value}"))
}

async fn verify_existing_file(path: &Path, expected_sha256: &str) -> Option<u64> {
    let meta = tokio::fs::metadata(path).await.ok()?;
    let size = meta.len();
    if !(MIN_INSTALLER_BYTES..=MAX_INSTALLER_BYTES).contains(&size) {
        return None;
    }
    let bytes = tokio::fs::read(path).await.ok()?;
    let actual = hex(&Sha256::digest(&bytes));
    actual.eq_ignore_ascii_case(expected_sha256).then_some(size)
}

async fn stream_and_verify(
    response: &mut reqwest::Response,
    file: &mut tokio::fs::File,
    expected_sha256: &str,
) -> Result<u64, String> {
    let mut hasher = Sha256::new();
    let mut total = 0u64;
    while let Some(chunk) = response.chunk().await.map_err(|e| format!("download interrompido: {e}"))? {
        total = total.checked_add(chunk.len() as u64).ok_or("tamanho do download excedeu o limite")?;
        if total > MAX_INSTALLER_BYTES { return Err("o instalador excede o limite permitido".into()); }
        hasher.update(&chunk);
        file.write_all(&chunk).await.map_err(|e| format!("falha ao salvar o instalador: {e}"))?;
    }
    if total < MIN_INSTALLER_BYTES { return Err("o instalador recebido está incompleto ou é pequeno demais".into()); }
    let actual = hex(&hasher.finalize());
    if !actual.eq_ignore_ascii_case(expected_sha256) { return Err("a verificação SHA-256 falhou; o arquivo foi descartado".into()); }
    Ok(total)
}

#[cfg(windows)]
async fn launch_elevated(path: &Path) -> Result<bool, String> {
    let script = format!(
        "$ErrorActionPreference='Stop'; $p=Start-Process -FilePath '{}' -ArgumentList '/S' -Verb RunAs -PassThru; if (!$p) {{ exit 1 }}; Write-Output $p.Id",
        ps_quote(&path.display().to_string())
    );
    let mut command = tokio::process::Command::new("powershell.exe");
    command.args(["-NoProfile", "-NonInteractive", "-Command", &script]).kill_on_drop(true);
    let output = timeout(Duration::from_secs(60), command.output())
        .await.map_err(|_| "o Windows demorou para confirmar a inicialização do instalador".to_string())?
        .map_err(|e| format!("não foi possível iniciar o PowerShell: {e}"))?;
    if !output.status.success() {
        let detail = String::from_utf8_lossy(&output.stderr).trim().to_string();
        return Err(if detail.is_empty() {
            "o Windows não confirmou a inicialização; a solicitação de elevação pode ter sido cancelada".into()
        } else { format!("o Windows não iniciou o instalador: {detail}") });
    }
    let pid = String::from_utf8_lossy(&output.stdout).trim().to_string();
    if pid.parse::<u32>().is_err() { return Err("o Windows não confirmou o processo do instalador".into()); }
    Ok(true)
}

#[cfg(not(windows))]
async fn launch_elevated(_path: &Path) -> Result<bool, String> {
    Err("a instalação automática é suportada somente no Windows".into())
}

fn dirs_downloads() -> Option<PathBuf> {
    std::env::var_os("USERPROFILE").map(|p| PathBuf::from(p).join("Downloads"))
}

fn ps_quote(value: &str) -> String { value.replace('\'', "''") }
fn hex(bytes: &[u8]) -> String { bytes.iter().map(|b| format!("{b:02x}")).collect() }

#[cfg(test)]
mod tests {
    use super::*;

    fn sample() -> VersionManifest {
        VersionManifest {
            version: "3.0.2".into(), release_date: "2026-11-30".into(), title: "release".into(),
            changelog: "changes".into(),
            installer_url: "https://github.com/victorcatto/Capivara-Booster/releases/download/v3.0.2/CapivaraBooster-Setup-v3.0.2.exe".into(),
            sha256: "a".repeat(64), mandatory: false,
        }
    }

    #[test]
    fn manifest_requires_exact_official_release_asset_and_hash() {
        let mut manifest = sample();
        assert!(validate_manifest(&manifest).is_ok());
        manifest.sha256.clear();
        assert!(validate_manifest(&manifest).is_err());
        manifest = sample();
        manifest.installer_url = manifest.installer_url.replace("https://github.com", "http://evil.example");
        assert!(validate_manifest(&manifest).is_err());
        manifest = sample();
        manifest.version = "v3.0.bad".into();
        assert!(validate_manifest(&manifest).is_err());
    }

    #[test]
    fn semantic_versions_order_prereleases_before_release() {
        assert!(parse_version("3.0.2-rc.1").unwrap() < parse_version("3.0.2").unwrap());
        assert!(parse_version("not-a-version").is_err());
    }
}
