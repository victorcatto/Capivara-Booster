import { invoke } from '../tauri';
import { t } from '../i18n';
import { addLog, logCompletion, el } from '../shell';

interface GameDetection { game_id: string; found: boolean; executable_path: string; install_directory: string; }

const GAMES: Array<{ id: string; name: string; icon: string }> = [
  { id: 'cs2', name: 'Counter-Strike 2', icon: '🎯' },
  { id: 'valorant', name: 'VALORANT', icon: '🏹' },
  { id: 'lol', name: 'League of Legends', icon: '⚔️' },
];

export async function renderGames(host: HTMLElement): Promise<void> {
  host.innerHTML = `
    <h1>${t('Games_Title', 'Otimização para Jogos Competitivos')}</h1>
    <p class="subtitle">${t('Games_Subtitle', 'Perfis competitivos para CS2, Valorant e LoL.')}</p>
    <div id="games-list"></div>`;

  const list = el<HTMLDivElement>('#games-list');
  if (!list) return;

  for (const game of GAMES) {
    if (game.id === 'lol') {
      const lol = await invoke<{
        found: boolean; install_root: string; game_exe_path: string; detection_source: string;
        vanguard_service_present: boolean; vanguard_service_running: boolean; vanguard_warnings: string[];
      }>('detect_lol_v3').catch(() => ({
        found: false, install_root: '', game_exe_path: '', detection_source: '',
        vanguard_service_present: false, vanguard_service_running: false, vanguard_warnings: [] as string[],
      }));
      const card = document.createElement('div');
      card.className = 'card section game-card';
      const vgcBadge = lol.vanguard_service_present
        ? `<span class="drv-status ${lol.vanguard_service_running ? 'drv-ok' : 'drv-warn'}" style="margin-left:8px;">Vanguard ${lol.vanguard_service_running ? 'OK' : 'Parado'}</span>`
        : '';
      card.innerHTML = `
        <div>
          <h3>${game.icon} ${game.name} ${lol.found ? '<span class="text-success" style="font-size:12px;">✔ Detectado</span>' : '<span class="text-danger" style="font-size:12px;">✘ Não encontrado</span>'}${vgcBadge}</h3>
          <div class="desc text-muted mono">${lol.game_exe_path || t('Game_NotFound', 'Instale o jogo ou verifique a instalação.')}</div>
          ${lol.detection_source ? `<div class="desc text-muted" style="font-size:11px;">Origem: ${lol.detection_source} • Prioridade exclusiva em Game\\League of Legends.exe</div>` : ''}
          ${lol.vanguard_warnings.map((w) => `<div class="desc" style="color:var(--warning);font-size:11.5px;margin-top:4px;">⚠️ ${w}</div>`).join('')}
        </div>
        <div class="actions">
          <button class="btn btn-primary" data-game="lol" ${lol.found ? '' : 'disabled'}>${t('Game_Optimize', 'Otimizar')}</button>
        </div>`;
      card.querySelector('button')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget as HTMLButtonElement;
        btn.disabled = true;
        try {
          addLog(`🎮 League of Legends (v3.0.0): aplicando perfil compatível com Vanguard...`);
          const res = await invoke<{ tweaks_applied: string[] }>('apply_lol_profile', { lowSpecClient: true, preferDx11: true });
          res.tweaks_applied.forEach((tw) => addLog(`✅ ${tw}`));
          logCompletion(`${game.name} ${t('Game_Optimized', 'otimizado com sucesso')}`);
        } catch (err) {
          addLog('❌ ' + String(err));
        } finally {
          btn.disabled = false;
        }
      });
      list.appendChild(card);
      continue;
    }

    const detection = await invoke<GameDetection>('detect_game', { gameId: game.id });
    const card = document.createElement('div');
    card.className = 'card section game-card';
    card.innerHTML = `
      <div>
        <h3>${game.icon} ${game.name} ${detection.found ? '<span class="text-success" style="font-size:12px;">✔ Detectado</span>' : '<span class="text-danger" style="font-size:12px;">✘ Não encontrado</span>'}</h3>
        <div class="desc text-muted mono">${detection.executable_path || t('Game_NotFound', 'Instale o jogo ou verifique a instalação.')}</div>
      </div>
      <div class="actions">
        <button class="btn btn-primary" data-game="${game.id}" ${detection.found ? '' : 'disabled'}>${t('Game_Optimize', 'Otimizar')}</button>
      </div>`;
    card.querySelector('button')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      btn.disabled = true;
      try {
        addLog(`🎮 ${game.name}: ${t('Game_Optimizing', 'aplicando perfil competitivo...')}`);
        await invoke('optimize_game', { gameId: game.id, exePath: detection.executable_path });
        if (game.id === 'cs2') {
          const cleared = await invoke<[number, number]>('clear_cs2_shader_cache', { exePath: detection.executable_path }).catch(() => [0, 0] as [number, number]);
          if (cleared[1] > 0) addLog(`🧹 Shader cache CS2: ${(cleared[0] / 1024 / 1024).toFixed(1)} MB limpos`);
        }
        logCompletion(`${game.name} ${t('Game_Optimized', 'otimizado com sucesso')}`);
      } catch (err) {
        addLog('❌ ' + String(err));
      } finally {
        btn.disabled = false;
      }
    });
    list.appendChild(card);
  }
}
