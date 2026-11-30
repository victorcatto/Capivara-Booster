import { invoke } from '../tauri';
import { t } from '../i18n';
import { addLog, el } from '../shell';

interface BackupRecord {
  id?: string; name?: string; category?: string; original_path?: string;
  backup_path?: string; description?: string; created_at?: string;
}

const SCOPE: Record<string, string> = {
  cs2: 'CS2', lol: 'League of Legends', valorant: 'VALORANT', poe: 'PoE 2',
  system: 'Sistema', registry: 'Registro', low_latency: 'Baixa Latência'
};

function fmtDate(raw?: string): string {
  if (!raw) return t('Backup_Date_Unknown', 'data desconhecida');
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString(t('Locale', 'pt-BR'));
}

function scopeLabel(cat?: string): string {
  if (!cat) return t('Backup_Scope_Unknown', 'escopo desconhecido');
  const key = cat.toLowerCase();
  return SCOPE[key] || cat;
}

export async function renderBackup(host: HTMLElement): Promise<void> {
  host.innerHTML = `
    <h1>${t('Backup_Title', 'Backup & Restauração')}</h1>
    <p class="subtitle">${t('Backup_Subtitle', 'Pontos de restauração, rollback de registro e backups de configuração.')}</p>

    <div class="card section">
      <h3>🛡️ ${t('Safety_Title', 'Segurança do Sistema')}</h3>
      <div class="actions">
        <button class="btn btn-primary" id="btn-restore-point">${t('Restore_Create_Point', 'Criar Ponto de Restauração')}</button>
        <button class="btn btn-danger" id="btn-revert">${t('Backup_RevertRegistry', 'Reverter Tweaks de Registro')}</button>
        <button class="btn btn-secondary" id="btn-restore-v3">${t('Backup_RestoreV3', 'Restaurar Padrão (v3.0.0)')}</button>
      </div>
    </div>

    <div class="section">
      <h3>💾 ${t('Backup_History', 'Backups de Configuração')}</h3>
      <div id="backup-list"></div>
    </div>`;

  let backups: BackupRecord[] = [];
  try { backups = await invoke<BackupRecord[]>('get_backups'); } catch (e) { addLog('⚠️ ' + String(e)); }
  const list = el<HTMLDivElement>('#backup-list');
  if (list) {
    if (!backups || backups.length === 0) {
      list.innerHTML = `<p class="text-muted">${t('Backup_Empty', 'Nenhum backup criado ainda nesta máquina.')}</p>`;
    } else {
      list.innerHTML = backups.map((backup) => {
        const id = backup.id || '';
        const name = backup.name || t('Backup_Unnamed', 'Backup sem nome');
        const scope = scopeLabel(backup.category);
        const desc = backup.description || t('Backup_NoDesc', 'sem descrição');
        const date = fmtDate(backup.created_at);
        return `
        <div class="list-row">
          <div style="flex:1;">
            <div class="name">${name} <span class="badge badge-reboot" style="margin-left:8px;font-size:10px;">${scope}</span></div>
            <div class="desc">${desc}</div>
            <div class="desc mono text-muted" style="font-size:11px;margin-top:2px;">${date} · ${backup.original_path || ''}</div>
          </div>
          <button class="btn btn-secondary btn-sm" data-backup-id="${id}" ${id ? '' : 'disabled'}>${t('Backup_Restore', 'Restaurar')}</button>
        </div>`;
      }).join('');
      list.querySelectorAll<HTMLButtonElement>('[data-backup-id]').forEach((button) => {
        button.addEventListener('click', async () => {
          const id = button.dataset.backupId || '';
          button.disabled = true;
          button.textContent = t('Backup_Restoring', 'Restaurando...');
          try {
            await invoke('restore_backup', { backupId: id });
            addLog(`✅ ${t('Backup_Restored', 'Backup restaurado')}: ${id}`);
            button.textContent = t('Backup_Restored', 'Restaurado');
          } catch (error) {
            addLog(`❌ ${String(error)}`);
            button.disabled = false;
            button.textContent = t('Backup_Restore', 'Restaurar');
          }
        });
      });
    }
  }

  el<HTMLButtonElement>('#btn-restore-point')?.addEventListener('click', async () => {
    try {
      await invoke('create_restore_point', { description: 'CapivaraBooster_Manual' });
      addLog('🛡️ ' + t('Restore_Point_Created', 'Ponto de restauração criado'));
    } catch (err) { addLog('❌ ' + String(err)); }
  });

  el<HTMLButtonElement>('#btn-revert')?.addEventListener('click', async () => {
    try {
      const n = await invoke<number>('revert_registry');
      addLog(`↩️ ${n} ${t('Registry_Reverted', 'valores de registro restaurados')}`);
    } catch (err) { addLog('❌ ' + String(err)); }
  });

  el<HTMLButtonElement>('#btn-restore-v3')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    try {
      const res = await invoke<{ registry_reverted: number; files_restored: number; power_plan_restored: string | null; legacy_v2_cleaned: number }>('restore_v3_defaults');
      addLog(`✅ v3.0.0 Restore: ${res.registry_reverted} reg, ${res.files_restored} cfg/ini, ${res.legacy_v2_cleaned} legados v2 limpos`);
    } catch (err) { addLog('❌ ' + String(err)); }
    finally { btn.disabled = false; }
  });
}
