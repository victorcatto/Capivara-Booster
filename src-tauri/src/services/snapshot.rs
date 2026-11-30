use std::path::PathBuf;
use chrono::Utc;
use serde::{Deserialize, Serialize};

use crate::services::process_executor::ProcessExecutor;
use crate::services::registry::{HKCU, HKLM, RegistryService, dirs_common_data};
use crate::services::restore::RestoreService;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TransactionalSnapshot {
    pub schema_version: String,
    pub created_at: String,
    pub active_power_plan_guid: Option<String>,
    pub notes: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct RestoreV3Outcome {
    pub registry_reverted: usize,
    pub files_restored: usize,
    pub power_plan_restored: Option<String>,
    pub legacy_v2_cleaned: usize,
}

pub struct SnapshotService {
    snapshot_path: PathBuf,
}

impl SnapshotService {
    pub fn new() -> Self {
        let dir = dirs_common_data().join("CapivaraBooster").join("snapshots");
        let _ = std::fs::create_dir_all(&dir);
        Self {
            snapshot_path: dir.join("v3_pre_apply.json"),
        }
    }

    pub fn load(&self) -> Option<TransactionalSnapshot> {
        std::fs::read_to_string(&self.snapshot_path)
            .ok()
            .and_then(|s| serde_json::from_str(&s).ok())
    }

    /// Captura o estado pré-aplicação (plano de energia ativo) em snapshots/v3_pre_apply.json.
    /// Só grava se ainda não houver snapshot ativo para preservar o estado original limpo.
    pub async fn capture_if_absent(&self, executor: &ProcessExecutor, notes: &str) -> Result<TransactionalSnapshot, String> {
        if let Some(existing) = self.load() {
            return Ok(existing);
        }
        let active_guid = query_active_power_guid(executor).await;
        let snap = TransactionalSnapshot {
            schema_version: "3.0.0".into(),
            created_at: Utc::now().to_rfc3339(),
            active_power_plan_guid: active_guid,
            notes: notes.into(),
        };
        let json = serde_json::to_string_pretty(&snap).map_err(|e| e.to_string())?;
        std::fs::write(&self.snapshot_path, json).map_err(|e| e.to_string())?;
        Ok(snap)
    }

    /// Parte síncrona do rollback (sem cruzar .await com MutexGuard):
    /// - Reverte todas as chaves de registro rastreadas
    /// - Restaura arquivos de configuração (.ini/.cfg)
    /// - Limpa resquícios legados da v2.5.0
    pub fn restore_sync_part(reg: &mut RegistryService, restore: &mut RestoreService) -> Result<(usize, usize, usize), String> {
        let registry_reverted = reg.revert_all_tracked()?;

        let mut files_restored = 0;
        for cat in ["cs2", "LoL", "PoE", "poe1", "poe2"] {
            files_restored += restore.restore_category(cat).unwrap_or(0);
        }

        let mut legacy_cleaned = 0usize;
        let legacy_ifeo = [
            r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options\cs2.exe\PerfOptions",
            r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options\League of Legends.exe\PerfOptions",
            r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options\LeagueClientUx.exe\PerfOptions",
            r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options\RiotClientServices.exe\PerfOptions",
        ];
        for key in legacy_ifeo {
            if reg.delete_value(HKLM, key, "CpuPriorityClass").unwrap_or(false) {
                legacy_cleaned += 1;
            }
            if reg.delete_value(HKLM, key, "CpuAffinityMask").unwrap_or(false) {
                legacy_cleaned += 1;
            }
            if reg.delete_value(HKLM, key, "IoPriority").unwrap_or(false) {
                legacy_cleaned += 1;
            }
        }
        if reg.delete_value(HKCU, r"SOFTWARE\Microsoft\DirectX\UserGpuPreferences", "cs2.exe").unwrap_or(false) {
            legacy_cleaned += 1;
        }

        Ok((registry_reverted, files_restored, legacy_cleaned))
    }

    /// Parte assíncrona do rollback: restaura o plano de energia original salvo no snapshot.
    pub async fn restore_async_part(&self, executor: &ProcessExecutor) -> Option<String> {
        let snap = self.load()?;
        let mut power_restored = None;
        if let Some(guid) = snap.active_power_plan_guid {
            let res = executor.execute_cmd(&format!("powercfg /setactive {guid}")).await;
            if res.exit_code == 0 {
                power_restored = Some(guid);
            }
        }
        let _ = std::fs::remove_file(&self.snapshot_path);
        power_restored
    }
}

async fn query_active_power_guid(executor: &ProcessExecutor) -> Option<String> {
    let out = executor.execute_cmd("powercfg /getactivescheme").await;
    out.stdout.split_whitespace().find_map(|tok| {
        let clean = tok.trim_matches(|c: char| !c.is_ascii_hexdigit() && c != '-');
        if clean.len() == 36 && clean.chars().filter(|c| *c == '-').count() == 4 {
            Some(clean.to_string())
        } else {
            None
        }
    })
}
