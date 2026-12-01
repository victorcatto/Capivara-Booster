use serde::Serialize;
use std::time::{Duration, Instant};
use tokio::net::TcpStream;
use tokio::time::timeout;

#[derive(Debug, Clone, Serialize)]
pub struct SpeedtestResult {
    pub server_name: String,
    pub server_location: String,
    pub ping_ms: u32,
    pub jitter_ms: u32,
    pub download_mbps: f64,
    pub upload_mbps: f64,
}

pub struct SpeedtestService;

impl SpeedtestService {
    pub fn new() -> Self { Self }

    pub async fn run(&self) -> Result<SpeedtestResult, String> {
        let client = reqwest::Client::builder()
            .user_agent("Mozilla/5.0 CapivaraBooster")
            .timeout(Duration::from_secs(40))
            .build().map_err(|e| e.to_string())?;

        // Host de referência (Cloudflare anycast, rede global confiável).
        let host = "speed.cloudflare.com";

        // 1. Ping: TCP connect x5.
        let mut pings = Vec::new();
        for _ in 0..5 {
            let start = Instant::now();
            if timeout(Duration::from_secs(3), TcpStream::connect(format!("{host}:443"))).await.ok().and_then(|r| r.ok()).is_some() {
                pings.push(start.elapsed().as_millis() as u32);
            }
            tokio::time::sleep(Duration::from_millis(80)).await;
        }
        if pings.is_empty() {
            return Err("não foi possível medir a conexão TCP com o servidor de teste".into());
        }
        let ping_ms = pings.iter().sum::<u32>() / pings.len() as u32;
        let jitter_ms = average_jitter(&pings);

        // 2. Download: 10 MB.
        let dl_url = "https://speed.cloudflare.com/__down?bytes=10000000";
        let start = Instant::now();
        let resp = client.get(dl_url).send().await
            .map_err(|e| format!("falha no download de teste: {e}"))?
            .error_for_status()
            .map_err(|e| format!("o servidor recusou o download de teste: {e}"))?;
        let bytes = resp.bytes().await.map_err(|e| format!("download de teste incompleto: {e}"))?;
        if bytes.len() != 10_000_000 {
            return Err(format!("resposta de download incompleta: {} de 10000000 bytes", bytes.len()));
        }
        let dl_elapsed = start.elapsed().as_secs_f64().max(0.001);
        let download_mbps = (bytes.len() as f64 * 8.0) / (dl_elapsed * 1_000_000.0);

        // 3. Upload: 1 MB. Report failure instead of fabricated throughput.
        let payload = vec![0u8; 1_000_000];
        let start = Instant::now();
        client.post("https://speed.cloudflare.com/__up").body(payload).send().await
            .map_err(|e| format!("falha no upload de teste: {e}"))?
            .error_for_status()
            .map_err(|e| format!("o servidor recusou o upload de teste: {e}"))?;
        let up_elapsed = start.elapsed().as_secs_f64().max(0.001);
        let upload_mbps = (1_000_000.0 * 8.0) / (up_elapsed * 1_000_000.0);

        Ok(SpeedtestResult {
            server_name: "Cloudflare".into(),
            server_location: "Anycast global".into(),
            ping_ms,
            jitter_ms,
            download_mbps: (download_mbps * 10.0).round() / 10.0,
            upload_mbps: (upload_mbps * 10.0).round() / 10.0,
        })
    }
}

fn average_jitter(samples: &[u32]) -> u32 {
    let differences = samples.windows(2).map(|pair| pair[0].abs_diff(pair[1])).collect::<Vec<_>>();
    if differences.is_empty() { return 0; }
    differences.iter().sum::<u32>() / differences.len() as u32
}

#[cfg(test)]
mod tests {
    use super::average_jitter;

    #[test]
    fn jitter_is_mean_of_neighboring_sample_differences() {
        assert_eq!(average_jitter(&[10, 14, 12, 18]), 4);
        assert_eq!(average_jitter(&[20]), 0);
        assert_eq!(average_jitter(&[]), 0);
    }
}