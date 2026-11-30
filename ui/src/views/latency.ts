import { invoke } from '../tauri';
import { t } from '../i18n';
import { addLog, logCompletion, el } from '../shell';

interface LatencyTweak {
  id: string; title: string; description: string; tooltip: string;
  requires_reboot: boolean; is_applied: boolean | null;
}

export async function renderLatency(host: HTMLElement): Promise<void> {
  const tweaks: LatencyTweak[] = await invoke('get_latency_tweaks');
  host.innerHTML = `
    <h1>${t('Latency_Title', 'Motor de Baixa Latência')}</h1>
    <p class="subtitle">${t('Latency_Subtitle', 'Ajustes de timer, energia, registro e rede para reduzir input lag e estabilizar frametime.')}</p>
    <div class="card" style="margin-bottom:18px;">
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="btn-latency-apply-all">${t('Latency_ApplyAll', 'Aplicar tudo')}</button>
        <button class="btn btn-secondary" id="btn-latency-revert-all">${t('Latency_RevertAll', 'Reverter tudo')}</button>
        <button class="btn btn-secondary" id="btn-standby">${t('Latency_ClearStandby', 'Limpar Standby List')}</button>
      </div>
    </div>
    <div id="latency-list"></div>`;

  const list = el<HTMLDivElement>('#latency-list');
  function renderRows() {
    if (!list) return;
    list.innerHTML = tweaks.map((tweak) => {
      const applied = tweak.is_applied === true;
      const badge = applied
        ? `<span class="badge badge-reboot" style="background:rgba(0,229,153,.15);color:#00E599;border-color:#00E59955;">${t('Latency_Applied', 'Aplicado')}</span>`
        : `<span class="badge badge-pending">${t('Latency_NotApplied', 'Não aplicado')}</span>`;
      return `
      <div class="card" style="margin-bottom:12px;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <strong>${tweak.title}</strong>
              ${badge}
              ${tweak.requires_reboot ? `<span class="badge badge-pending">${t('Latency_RequiresReboot', 'Requer reinício')}</span>` : ''}
            </div>
            <p class="text-muted" style="margin:6px 0 0;font-size:13px;">${tweak.description}</p>
          </div>
          <button class="btn ${applied ? 'btn-secondary' : 'btn-primary'} btn-sm" data-latency-id="${tweak.id}">
            ${applied ? t('Latency_Revert', 'Reverter') : t('Latency_Apply', 'Aplicar')}
          </button>
        </div>
      </div>`;
    }).join('');
    list.querySelectorAll<HTMLButtonElement>('[data-latency-id]').forEach((button) => {
      button.addEventListener('click', async () => {
        const id = button.dataset.latencyId!;
        button.disabled = true;
        try {
          const applied = await invoke<boolean>('apply_latency_tweak', { tweakId: id });
          const tweak = tweaks.find((x) => x.id === id);
          if (tweak) tweak.is_applied = applied;
          addLog(`${applied ? '⚡' : '↩️'} ${tweak?.title ?? id}: ${applied ? t('Latency_Applied', 'aplicado') : t('Latency_Reverted', 'revertido')}`);
          if (applied) logCompletion(t('Latency_Profile_Applied', 'Perfil baixa latência aplicado'));
          renderRows();
        } catch (error) {
          addLog(`❌ ${String(error)}`);
          button.disabled = false;
        }
      });
    });
  }

  renderRows();

  el<HTMLButtonElement>('#btn-latency-apply-all')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    for (const tweak of tweaks) {
      try { await invoke('apply_latency_tweak', { tweakId: tweak.id }); tweak.is_applied = true; } catch (err) { addLog('❌ ' + String(err)); }
    }
    addLog('⚡ ' + t('Latency_Profile_Applied', 'Perfil baixa latência aplicado'));
    logCompletion(t('Latency_Profile_Applied', 'Perfil baixa latência aplicado'));
    renderRows();
    btn.disabled = false;
  });

  el<HTMLButtonElement>('#btn-latency-revert-all')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    for (const tweak of tweaks) {
      try { await invoke('apply_latency_tweak', { tweakId: tweak.id }); tweak.is_applied = false; } catch (err) { addLog('❌ ' + String(err)); }
    }
    addLog('↩️ ' + t('Latency_Profile_Reverted', 'Perfil baixa latência revertido'));
    logCompletion(t('Latency_Profile_Reverted', 'Perfil baixa latência revertido'));
    renderRows();
    btn.disabled = false;
  });

  el<HTMLButtonElement>('#btn-standby')?.addEventListener('click', async () => {
    try { await invoke('clear_standby_list'); addLog('🧹 ' + t('Latency_Standby_Cleared', 'Standby list limpa')); logCompletion(t('Latency_Standby_Cleared', 'Standby list limpa')); } catch (err) { addLog('❌ ' + String(err)); }
  });
}