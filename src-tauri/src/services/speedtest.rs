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

    fn pick_attr(xml: &str, tag: &str, attr: &str) -> Option<String> {
        let needle = format!("<{tag}");
        let mut search = xml.as_str();
        while let Some(pos) = search.find(needle) {
            let seg = &search[pos..];
            let end = seg.find('>').unwrap_or(seg.len());
            let tagstr = &seg[..end];
            let key = format!("{attr}=\"");
            if let Some(kp) = tagstr.find(&key) {
                let rest = &tagstr[kp + key.len()..];
                if let Some(qp) = rest.find('"') {
                    return Some(rest[..qp].to_string());
                }
            }
            search = &search[pos + needle.len()..];
        }
        None
    }

    fn nearest_server(xml: &str, client_lat: f64, client_lon: f64) -> (String, String, String) {
        // returns (url, name, location)
        let mut best: Option<(f64, String, String, String)> = None;
        let mut cursor = 0;
        while let Some(pos) = xml[cursor..].find("<server ") {
            let abs = cursor + pos;
            let end = xml[abs..].find("/>").map(|e| abs + e + 2).unwrap_or(xml.len());
            let seg = &xml[abs..end];
            let url = Self::attr(seg, "url");
            let name = Self::attr(seg, "sponsor").unwrap_or_else(|| Self::attr(seg, "name").unwrap_or_default());
            let loc = Self::attr(seg, "name").unwrap_or_default();
            let lat: f64 = Self::attr(seg, "lat").and_then(|s| s.parse().ok()).unwrap_or(0.0);
            let lon: f64 = Self::attr(seg, "lon").and_then(|s| s.parse().ok()).unwrap_or(0.0);
            let dist = (lat - client_lat).powi(2) + (lon - client_lon).powi(2);
            if let Some(u) = url {
                if best.as_ref().map(|b| dist < b.0).unwrap_or(true) {
                    best = Some((dist, u, name, loc));
                }
            }
            cursor = end;
        }
        match best {
            Some((_, u, n, l)) => (u, n, l),
            None => ("https://speedtest.net".into(), "Speedtest".into(), "Auto".into()),
        }
    }

    fn attr(seg: &str, key: &str) -> Option<String> {
        let needle = format!("{key}=\"");
        let kp = seg.find(&needle)?;
        let rest = &seg[kp + needle.len()..];
        let qp = rest.find('"')?;
        Some(rest[..qp].to_string())
    }

    pub async fn run(&self) -> Result<SpeedtestResult, String> {
        let client = reqwest::Client::builder()
            .user_agent("Mozilla/5.0 CapivaraBooster")
            .timeout(Duration::from_secs(40))
            .build().map_err(|e| e.to_string())?;

        // 1. Config + lista de servidores.
        let cfg_text = client.get("https://www.speedtest.net/speedtest-config.php").send().await.map_err(|e| e.to_string())?.text().await.map_err(|e| e.to_string())?;
        let client_lat: f64 = Self::pick_attr(&cfg_text, "client", "lat").and_then(|s| s.parse().ok()).unwrap_or(0.0);
        let client_lon: f64 = Self::pick_attr(&cfg_text, "client", "lon").and_then(|s| s.parse().ok()).unwrap_or(0.0);

        // Lista de servidores (endpoint separado).
        let servers_text = client.get("https://www.speedtest.net/speedtest-servers-static.php").send().await.map_err(|e| e.to_string())?.text().await.map_err(|e| e.to_string())?;
        let (server_url, server_name, server_location) = Self::nearest_server(&servers_text, client_lat, client_lon);

        // host para ping.
        let host = server_url.split('/').nth(2).unwrap_or("speedtest.net").to_string();

        // 2. Ping: TCP connect x3.
        let mut pings = Vec::new();
        for _ in 0..3 {
            let start = Instant::now();
            if timeout(Duration::from_secs(3), TcpStream::connect(format!("{host}:8080"))).await.ok().and_then(|r| r.ok()).is_some() {
                pings.push(start.elapsed().as_millis() as u32);
            }
            tokio::time::sleep(Duration::from_millis(100)).await;
        }
        let ping_ms = if pings.is_empty() { 0 } else { pings.iter().sum::<u32>() / pings.len() as u32 };
        let jitter_ms = if pings.len() < 2 { 0 } else {
            let max = *pings.iter().max().unwrap();
            let min = *pings.iter().min().unwrap();
            max - min
        };

        // 3. Download: baixa ~10MB.
        let dl_url = format!("{}?x={}&.jpg", server_url.trim_end_matches('/'), chrono_stamp());
        let start = Instant::now();
        let resp = client.get(&dl_url).send().await.map_err(|e| e.to_string())?;
        let bytes = resp.bytes().await.map_err(|e| e.to_string())?;
        let dl_elapsed = start.elapsed().as_secs_f64().max(0.001);
        let download_mbps = (bytes.len() as f64 * 8.0) / (dl_elapsed * 1_000_000.0);

        // 4. Upload: POST 1MB.
        let payload = vec![0u8; 1_000_000];
        let start = Instant::now();
        let _ = client.post(&server_url).body(payload).send().await;
        let up_elapsed = start.elapsed().as_secs_f64().max(0.001);
        let upload_mbps = (1_000_000.0 * 8.0) / (up_elapsed * 1_000_000.0);

        Ok(SpeedtestResult {
            server_name,
            server_location,
            ping_ms,
            jitter_ms,
            download_mbps: (download_mbps * 10.0).round() / 10.0,
            upload_mbps: (upload_mbps * 10.0).round() / 10.0,
        })
    }
}

fn chrono_stamp() -> u64 {
    use std::time::{SystemTime, UNIX_EPOCH};
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0)
}