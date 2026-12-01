import { invoke } from '../tauri';
import { t } from '../i18n';
import { addLog, logCompletion, el, isAuthed } from '../shell';

interface GameDetection { game_id: string; found: boolean; executable_path: string; }
interface LiveTelemetry {
  cpu_name: string; cpu_load_percent: number;
  ram_total_gb: number; ram_used_gb: number;
  gpu_name: string; power_plan: string; uptime_hours: number;
}

export async function renderDashboard(host: HTMLElement): Promise<void> {
  host.innerHTML = `
    <h1>${t('Dashboard_Title', 'Visão Geral do Sistema')}</h1>
    <p class="subtitle">${t('Dashboard_Subtitle', 'Telemetria ao vivo do hardware e aceleração do sistema em um clique.')}</p>

    <div class="status-grid">
      <div class="status-card"><h4>${t('Dash_Cpu', 'Processador')}</h4><strong id="tm-cpu" class="text-muted">—</strong><small id="tm-cpu-load">—</small></div>
      <div class="status-card"><h4>${t('Dash_Ram', 'Memória')}</h4><strong id="tm-ram" class="text-muted">—</strong><div class="mini-bar"><div id="tm-ram-bar"></div></div><small id="tm-ram-pct">—</small></div>
      <div class="status-card"><h4>${t('Dash_Gpu', 'Placa de Vídeo')}</h4><strong id="tm-gpu" class="text-muted">—</strong><small id="tm-uptime">—</small></div>
      <div class="status-card"><h4>${t('Dash_Power', 'Plano de Energia')}</h4><strong id="tm-plan" class="text-muted">—</strong><small id="hpet-status">—</small></div>
    </div>

    <div class="status-grid status-grid-2">
      <div class="status-card"><h4>${t('Dash_Latency_Badge', 'Latência')}</h4><strong id="latency-badge" class="text-muted">—</strong><small>HPET / Dynamic Tick</small></div>
      <div class="status-card"><h4>${t('Dash_Games_Card', 'Esports Suite')}</h4><strong id="games-summary">—</strong><small>CS2 / Valorant / LoL / PoE</small></div>
    </div>

    <div class="card" style="margin-top:18px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <h3>🌐 ${t('Servers_Title', 'Status dos Servidores & Ping')}</h3>
        <button class="btn btn-secondary btn-sm" id="btn-refresh-servers">${t('Servers_Refresh', 'Atualizar ping')}</button>
      </div>
      <p class="subtitle" style="margin-bottom:12px;">${t('Servers_Sub', 'Latência real da sua máquina até os servidores regionais de CS2, VALORANT e LoL.')}</p>
      <div id="servers-list" class="status-grid status-grid-4">
        <div class="status-card"><h4>Counter-Strike 2</h4><strong class="text-muted">—</strong></div>
        <div class="status-card"><h4>VALORANT</h4><strong class="text-muted">—</strong></div>
        <div class="status-card"><h4>League of Legends</h4><strong class="text-muted">—</strong></div>
      </div>
    </div>

    <div class="hero">
      <h2>${t('Dashboard_QuickBoost_Title', 'Otimização de Gravação de Jogo')}</h2>
      <p class="subtitle">${t('Dashboard_QuickBoost_Desc', 'Cria ponto de restauração e desativa gravação em segundo plano. Não altera plano de energia, DNS ou serviços.')}</p>
      <div class="progress"><div class="progress-bar" id="boost-progress"></div></div>
      <div class="actions">
        <button class="btn btn-primary" id="btn-quick-boost">${t('Dashboard_QuickBoost_Button', 'Aplicar gravação leve')}</button>
        <button class="btn btn-secondary" id="btn-standby">${t('Dash_Purge_Standby', 'Liberar RAM (Standby)')}</button>
        <button class="btn btn-secondary" id="btn-report">${t('Report_Button', 'Relatório Completo')}</button>
        <button class="btn btn-secondary" id="btn-refresh">${t('Dashboard_Refresh_Button', 'Atualizar')}</button>
      </div>
    </div>

    <div class="card">
      <h3>🛡️ ${t('Dashboard_Safety_Title', 'Garantia de Segurança')}</h3>
      <p class="subtitle" style="margin-bottom:16px;">${t('Dashboard_Safety_Desc', 'Ponto de restauração automático antes de qualquer alteração.')}</p>
      <div class="actions" style="margin-top:0;">
        <button class="btn btn-secondary" id="btn-restore-point">${t('Restore_Create_Point', 'Criar Ponto de Restauração')}</button>
        <button class="btn btn-danger" id="btn-revert-registry">${t('Backup_RevertRegistry', 'Reverter Tweaks de Registro')}</button>
      </div>
    </div>`;

  const refresh = async () => {
    // Telemetria ao vivo: uma consulta só, sem travar a UI.
    try {
      const tm = await invoke<LiveTelemetry>('get_live_telemetry');
      const set = (id: string, v: string) => { const n = el<HTMLElement>(id); if (n) n.textContent = v; };
      set('#tm-cpu', tm.cpu_name || '—');
      set('#tm-cpu-load', t('Dash_Cpu_Load', 'Carga atual') + `: ${tm.cpu_load_percent}%`);
      set('#tm-ram', `${tm.ram_used_gb.toFixed(1)} / ${tm.ram_total_gb.toFixed(1)} GB`);
      const pct = tm.ram_total_gb > 0 ? Math.round((tm.ram_used_gb / tm.ram_total_gb) * 100) : 0;
      const bar = el<HTMLDivElement>('#tm-ram-bar');
      if (bar) bar.style.width = `${Math.min(pct, 100)}%`;
      set('#tm-ram-pct', `${pct}% ${t('Dash_Ram_Used', 'em uso')}`);
      set('#tm-gpu', tm.gpu_name || '—');
      set('#tm-uptime', `${t('Dash_Uptime', 'Ligado há')} ${tm.uptime_hours}h`);
      set('#tm-plan', tm.power_plan || '—');
    } catch { /* telemetria falhou: cards ficam com — */ }

    const hpetStatus = el<HTMLSpanElement>('#hpet-status');
    if (hpetStatus) {
      try {
        const disabled = await invoke<boolean>('get_hpet_status');
        hpetStatus.textContent = disabled ? 'HPET: Dynamic Tick ON' : 'HPET: padrão';
        hpetStatus.className = disabled ? 'text-success' : '';
      } catch { hpetStatus.textContent = 'HPET: N/A'; }
    }
    const latBadge = el<HTMLSpanElement>('#latency-badge');
    if (latBadge) {
      try {
        const disabled = await invoke<boolean>('get_hpet_status');
        latBadge.textContent = disabled ? t('Dash_Latency_Optimized', 'Otimizada') : t('Dash_Latency_Default', 'Padrão do Windows');
        latBadge.className = disabled ? 'text-success' : 'text-muted';
      } catch { latBadge.textContent = '—'; }
    }

    const games = ['cs2', 'valorant', 'lol'];
    const results = await Promise.all(games.map((g) => invoke<GameDetection>('detect_game', { gameId: g })));
    const poe = await invoke<Array<{ game: string; found: boolean }>>('detect_poe');
    const found = results.filter((r) => r.found).length + poe.filter((p) => p.found).length;
    const total = results.length + poe.length;
    const mark = (ok: boolean) => (ok ? '✔' : '✘');
    const summary = el<HTMLSpanElement>('#games-summary');
    if (summary) {
      summary.textContent = `${found}/${total} (CS2: ${mark(results[0].found)}, Valorant: ${mark(results[1].found)}, LoL: ${mark(results[2].found)}, PoE: ${mark(poe.some((p) => p.found))})`;
    }
  };
  refresh().catch(() => {});

  el<HTMLButtonElement>('#btn-refresh')?.addEventListener('click', () => refresh().catch(() => {}));

  el<HTMLButtonElement>('#btn-standby')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    try {
      await invoke('purge_standby_list');
      logCompletion(t('Dash_Standby_Done', 'RAM em cache liberada'));
      await refresh();
    } catch (err) { addLog('❌ ' + String(err)); }
    finally { btn.disabled = false; }
  });

  el<HTMLButtonElement>('#btn-report')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    btn.textContent = t('Report_Generating', 'Gerando relatório...');
    try {
      const path = await invoke<string>('generate_full_report');
      logCompletion(`${t('Report_Done', 'Relatório salvo na Área de Trabalho')}: ${path}`);
      btn.textContent = t('Report_Button', 'Relatório Completo');
    } catch (err) {
      addLog('❌ ' + String(err));
      btn.textContent = t('Report_Button', 'Relatório Completo');
    } finally { btn.disabled = false; }
  });

  el<HTMLButtonElement>('#btn-quick-boost')?.addEventListener('click', async (e) => {
    if (!isAuthed()) {
      addLog('⚠️ ' + t('Auth_Required', 'Entre na sua conta antes de aplicar otimizações.'));
      return;
    }
    const btn = e.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    const bar = el<HTMLDivElement>('#boost-progress');
    try {
      addLog('⚡ ' + t('Boost_Starting', 'Aplicando captura leve de jogo...'));
      if (bar) bar.style.width = '20%';
      const restorePointCreated = await invoke<boolean>('create_restore_point', { description: 'CapivaraBooster_QuickBoost' });
      if (!restorePointCreated) throw new Error(t('Restore_Point_Failed', 'Não foi possível criar o ponto de restauração. A otimização não foi aplicada.'));
      if (bar) bar.style.width = '45%';
      const optimized = await invoke<boolean>('apply_system_optimizations');
      if (!optimized) throw new Error(t('Boost_Apply_Failed', 'A otimização não foi aplicada.'));
      if (bar) bar.style.width = '80%';
      await refresh().catch(() => {});
      if (bar) bar.style.width = '100%';
      logCompletion(t('Boost_Done', 'Captura leve aplicada'));
    } catch (err) {
      addLog('❌ ' + String(err));
    } finally {
      btn.disabled = false;
      setTimeout(() => { if (bar) bar.style.width = '0'; }, 1500);
    }
  });

  el<HTMLButtonElement>('#btn-restore-point')?.addEventListener('click', async () => {
    try {
      await invoke('create_restore_point', { description: 'CapivaraBooster_Manual' });
      addLog('🛡️ ' + t('Restore_Point_Created', 'Ponto de restauração criado'));
    } catch (err) { addLog('❌ ' + String(err)); }
  });

  el<HTMLButtonElement>('#btn-revert-registry')?.addEventListener('click', async () => {
    try {
      const n = await invoke<number>('revert_registry');
      addLog(`↩️ ${n} ${t('Registry_Reverted', 'valores de registro restaurados')}`);
    } catch (err) { addLog('❌ ' + String(err)); }
  });

  el<HTMLButtonElement>('#btn-refresh-servers')?.addEventListener('click', () => refreshServers());
  refreshServers();
}

async function refreshServers(): Promise<void> {
  const host = el<HTMLDivElement>('#servers-list');
  if (!host) return;
  try {
    const list = await invoke<Array<{ game: string; region: string; status: string; ping_ms: number | null; quality: string; endpoint: string }>>('get_server_status').catch(() => []);
    if (!list || list.length === 0) return;
    host.innerHTML = list.map((s) => {
      const ping = s.ping_ms == null ? t('Servers_NoPing', 'sem resposta') : `${s.ping_ms} ms`;
      const q = s.quality || '';
      const color = q === 'Excelente' ? '#00E599' : q === 'Estavel' ? '#00D1FF' : q === 'Instavel' ? '#FFC857' : q === 'Ruim' ? '#FF6B6B' : 'var(--text-muted)';
      return `<div class="status-card" style="border-color:${color}55;">
        <h4>${s.game}</h4>
        <strong style="color:${color};">${ping}</strong>
        <small style="display:block;color:${color};font-weight:700;">${q}</small>
        <small class="text-muted">${s.status} · ${s.region}</small>
        <small class="text-muted mono">${s.endpoint}</small>
      </div>`;
    }).join('');
  } catch (e) { addLog('⚠️ ' + String(e)); }
}

