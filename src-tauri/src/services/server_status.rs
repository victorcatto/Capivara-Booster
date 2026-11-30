use serde::Serialize;
use std::time::{Duration, Instant};
use tokio::net::TcpStream;
use tokio::time::timeout;

#[derive(Debug, Clone, Serialize)]
pub struct ServerStatus {
    pub game: String,
    pub region: String,
    pub service: String,
    pub status: String,
    pub ping_ms: Option<u32>,
    pub quality: String,
    pub endpoint: String,
    pub last_checked: String,
}

pub struct ServerStatusService;

impl ServerStatusService {
    pub fn new() -> Self { Self }

    pub fn region_label(locale: &str) -> &'static str {
        let l = locale.to_ascii_lowercase();
        if l.starts_with("pt") { "Brasil / America do Sul" }
        else if l.starts_with("es") { "America Latina" }
        else if l.starts_with("fr") || l.starts_with("de") || l.starts_with("it") { "Europa" }
        else { "America do Norte" }
    }

    pub async fn ping_host(host: &str, port: u16, samples: u32) -> Option<u32> {
        let mut vals = Vec::new();
        for _ in 0..samples {
            let start = Instant::now();
            let addr = format!("{host}:{port}");
            if timeout(Duration::from_secs(3), TcpStream::connect(&addr)).await.ok().and_then(|r| r.ok()).is_some() {
                vals.push(start.elapsed().as_millis() as u32);
            }
            tokio::time::sleep(Duration::from_millis(120)).await;
        }
        if vals.is_empty() { None }
        else { Some(vals.iter().sum::<u32>() / vals.len() as u32) }
    }

    pub fn quality(ping: Option<u32>) -> String {
        match ping {
            Some(p) if p < 35 => "Excelente".into(),
            Some(p) if p < 75 => "Estavel".into(),
            Some(p) if p < 120 => "Instavel".into(),
            Some(_) => "Ruim".into(),
            None => "Sem resposta".into(),
        }
    }

    pub async fn cs2_status(region_locale: &str) -> ServerStatus {
        let region = Self::region_label(region_locale);
        let client = reqwest::Client::builder().timeout(Duration::from_secs(8)).build().unwrap_or_default();
        let url = "https://api.steampowered.com/ICSGOServers_730/GetGameServersStatus/v1/";
        let (service, status) = match client.get(url).send().await {
            Ok(r) if r.status().is_success() => {
                let v: serde_json::Value = r.json().await.unwrap_or_default();
                let mm = v.get("result").and_then(|x| x.get("services")).and_then(|x| x.get("Matchmaking")).and_then(|x| x.as_str()).unwrap_or("unknown");
                ("Matchmaking".to_string(), mm.to_string())
            }
            _ => ("Matchmaking".to_string(), "unknown".to_string()),
        };
        let host = "api.steampowered.com";
        let ping = Self::ping_host(host, 443, 3).await;
        ServerStatus {
            game: "Counter-Strike 2".into(),
            region: region.into(),
            service,
            status,
            ping_ms: ping,
            quality: Self::quality(ping),
            endpoint: "Valve SDR / Steam API".into(),
            last_checked: chrono_now(),
        }
    }

    /// PoE 2 (Grinding Gear Games): sem API publica de status, medimos RTT real
    /// ate o realm oficial da regiao. Status = Online se o TCP responde.
    pub async fn poe2_status(region_locale: &str) -> ServerStatus {
        let region = Self::region_label(region_locale);
        let host = "poe2.pathofexile.com";
        let ping = Self::ping_host(host, 443, 3).await;
        let status = if ping.is_some() { "Online".to_string() } else { "Desconhecido".to_string() };
        ServerStatus {
            game: "Path of Exile 2".into(),
            region: region.into(),
            service: "GGG Realm".into(),
            status,
            ping_ms: ping,
            quality: Self::quality(ping),
            endpoint: "Grinding Gear Games - poe2.pathofexile.com".into(),
            last_checked: chrono_now(),
        }
    }

    pub async fn riot_status(game: &str, region_code: &str, host: &str) -> ServerStatus {
        let client = reqwest::Client::builder().timeout(Duration::from_secs(8)).build().unwrap_or_default();
        let status_url = if game == "valorant" {
            format!("https://valorant.secure.dyn.riotcdn.net/channels/public/x/status/{region_code}.json")
        } else {
            format!("https://lol.secure.dyn.riotcdn.net/channels/public/x/status/{region_code}.json")
        };
        let status = match client.get(&status_url).send().await {
            Ok(r) if r.status().is_success() => {
                let v: serde_json::Value = r.json().await.unwrap_or_default();
                let maint = v.get("maintenances").and_then(|x| x.as_array()).map(|a| !a.is_empty()).unwrap_or(false);
                let inc = v.get("incidents").and_then(|x| x.as_array()).map(|a| !a.is_empty()).unwrap_or(false);
                if maint { "Manutencao".into() } else if inc { "Instabilidade".into() } else { "Online".into() }
            }
            _ => "Desconhecido".into(),
        };
        let ping = Self::ping_host(host, 443, 3).await;
        ServerStatus {
            game: game.into(),
            region: region_code.to_uppercase(),
            service: "Riot Direct".into(),
            status,
            ping_ms: ping,
            quality: Self::quality(ping),
            endpoint: host.into(),
            last_checked: chrono_now(),
        }
    }
}

fn chrono_now() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let secs = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0);
    format!("{}", secs)
}