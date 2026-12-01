import { invoke } from '../tauri';
import { t } from '../i18n';
import { addLog, logCompletion, el } from '../shell';

interface SpeedtestResult {
  server_name: string; server_location: string;
  ping_ms: number; jitter_ms: number; download_mbps: number; upload_mbps: number;
}

export async function renderNetwork(host: HTMLElement): Promise<void> {
  host.innerHTML = `
    <h1>${t('Network_Title', 'Otimização de Rede')}</h1>
    <p class="subtitle">${t('Network_Subtitle', 'Meça sua conexão real e aplique ajustes de latência de pacotes.')}</p>

    <div class="card" style="margin-bottom:18px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <h3>🚀 ${t('Network_Speedtest_Title', 'Speedtest')}</h3>
        <button class="btn btn-primary" id="btn-speedtest">${t('Network_Speedtest_Button', 'Iniciar teste')}</button>
      </div>
      <div id="speedtest-result" class="status-grid status-grid-3" style="margin-top:14px;">
        <div class="status-card"><h4>${t('Network_PingTCP', 'Ping TCP')}</h4><strong id="st-ping" class="text-muted">-</strong></div>
        <div class="status-card"><h4>Jitter</h4><strong id="st-jitter" class="text-muted">-</strong></div>
        <div class="status-card"><h4>Download</h4><strong id="st-down" class="text-muted">-</strong></div>
        <div class="status-card"><h4>Upload</h4><strong id="st-up" class="text-muted">-</strong></div>
      </div>
      <p class="hint">${t('Network_Ping_Note', 'O ping mede a conexão TCP até o Cloudflare Anycast. Não é o ping do servidor do jogo.')}</p>
      <p class="text-muted mono" id="st-server" style="margin-top:10px;font-size:12px;"></p>
    </div>

    <div class="card">
      <h3>🛠️ ${t('Network_Tweaks_Title', 'Ajustes de rede')}</h3>
      <p class="subtitle">${t('Network_Tweaks_Sub', 'Reduz latência de pacotes e prioriza tráfego em primeiro plano.')}</p>
      <div id="network-tweaks"></div>
    </div>`;

  el<HTMLButtonElement>('#btn-speedtest')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    btn.textContent = t('Network_Speedtest_Running', 'Testando...');
    addLog('🌐 ' + t('Network_Speedtest_Running', 'Iniciando speedtest...'));
    try {
      const r = await invoke<SpeedtestResult>('run_speedtest');
      const set = (id: string, v: string) => { const n = el<HTMLElement>(id); if (n) n.textContent = v; };
      set('#st-ping', `${r.ping_ms} ms`);
      set('#st-jitter', `${r.jitter_ms} ms`);
      set('#st-down', `${r.download_mbps} Mbps`);
      set('#st-up', `${r.upload_mbps} Mbps`);
      set('#st-server', `${r.server_name} · ${r.server_location}`);
      logCompletion(t('Network_Speedtest_Done', 'Speedtest concluído'));
      addLog(`✅ ${t('Network_Speedtest_Done', 'Speedtest concluído')}: ${r.download_mbps} Mbps ↓ / ${r.upload_mbps} Mbps ↑ / ${r.ping_ms} ms`);
    } catch (err) {
      addLog('❌ ' + String(err));
    } finally {
      btn.disabled = false;
      btn.textContent = t('Network_Speedtest_Button', 'Iniciar teste');
    }
  });

  // Ajustes de rede reaproveitam o catálogo de baixa latência (Nagle).
  const tweaks = await invoke<Array<{ id: string; title: string; description: string; is_applied: boolean | null }>>('get_latency_tweaks');
  const net = tweaks.filter((x) => x.id === 'nagle');
  const list = el<HTMLDivElement>('#network-tweaks');
  if (list) {
    list.innerHTML = net.map((tw) => {
      const applied = tw.is_applied === true;
      return `<div class="card" style="margin-bottom:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <strong>${tw.title}</strong>
            <p class="text-muted" style="margin:6px 0 0;font-size:13px;">${tw.description}</p>
          </div>
          <button class="btn ${applied ? 'btn-secondary' : 'btn-primary'} btn-sm" data-net-id="${tw.id}">
            ${applied ? t('Network_Revert', 'Reverter') : t('Network_Apply', 'Aplicar')}
          </button>
        </div>
      </div>`;
    }).join('') || `<p class="text-muted">${t('Network_NoTweaks', 'Nenhum ajuste de rede disponível.')}</p>`;
    list.querySelectorAll<HTMLButtonElement>('[data-net-id]').forEach((button) => {
      button.addEventListener('click', async () => {
        button.disabled = true;
        try {
          await invoke('apply_latency_tweak', { tweakId: button.dataset.netId });
          addLog('⚡ ' + t('Network_Applied', 'Ajuste de rede aplicado'));
          logCompletion(t('Network_Applied', 'Ajuste de rede aplicado'));
          button.textContent = t('Network_Revert', 'Reverter');
          button.className = 'btn btn-secondary btn-sm';
        } catch (err) {
          addLog('❌ ' + String(err));
          button.disabled = false;
        }
      });
    });
  }
}
