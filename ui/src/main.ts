import './styles/theme.css';
import './styles/controls.css';
import { loadI18n, t } from './i18n';
import { invoke } from './tauri';
import { refreshAuth, renderAuth, setupConsoleToggle, setupLanguageSwitch, addLog, addLogAction, refreshLogs, el } from './shell';
import { renderDashboard } from './views/dashboard';
import { renderDebloat } from './views/debloat';
import { renderCleaner } from './views/cleaner';
import { renderBoost } from './views/boost';
import { renderLatency } from './views/latency';
import { renderNetwork } from './views/network';
import { renderGames } from './views/games';
import { renderCs2 } from './views/cs2';
import { renderPoe } from './views/poe';
import { renderDrivers } from './views/drivers';
import { renderBackup } from './views/backup';

type ViewRenderer = (host: HTMLElement) => Promise<void> | void;

const views: Record<string, ViewRenderer> = {
  dashboard: renderDashboard,
  debloat: renderDebloat,
  cleaner: renderCleaner,
  boost: renderBoost,
  latency: renderLatency,
  network: renderNetwork,
  games: renderGames,
  cs2: renderCs2,
  poe: renderPoe,
  drivers: renderDrivers,
  backup: renderBackup,
};

let currentView = 'dashboard';
let pendingUpdate: { available: boolean; version: string | null; installer_url: string | null; sha256: string | null; changelog: string | null } | null = null;
let downloadedVersion: string | null = null;
let downloadingUpdate = false;
let consoleUpdateBtn: HTMLButtonElement | null = null;

async function navigate(view: string): Promise<void> {
  currentView = view;
  document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', (n as HTMLElement).dataset.view === view));
  const host = el<HTMLElement>('#view-host');
  if (host) await views[view]?.(host);
  el<HTMLElement>('#app')?.classList.remove('mobile-nav-open');
  el<HTMLButtonElement>('#mobile-nav-toggle')?.setAttribute('aria-expanded', 'false');
  renderUpdateBanner();
}

function setUpdateButtonsState(disabled: boolean, label: string, success = false): void {
  const popupBtn = el<HTMLButtonElement>('#btn-apply-update');
  for (const btn of [popupBtn, consoleUpdateBtn]) {
    if (!btn) continue;
    btn.disabled = disabled;
    btn.textContent = label;
    btn.classList.toggle('btn-success', success);
  }
}

export async function applyPendingUpdate(): Promise<void> {
  if (!pendingUpdate?.version || !pendingUpdate.installer_url || !pendingUpdate.sha256) return;
  setUpdateButtonsState(true, t('Update_Installing', 'Iniciando instalador...'));
  try {
    const outcome = await invoke<{ bytes_downloaded: number; installer_path: string; launched: boolean }>('apply_update', { version: pendingUpdate.version, installerUrl: pendingUpdate.installer_url, sha256: pendingUpdate.sha256 });
    if (!outcome.launched) throw new Error(t('Update_Launch_Failed', 'O instalador foi baixado, mas o Windows não confirmou a inicialização.'));
    const mb = (outcome.bytes_downloaded / 1_048_576).toFixed(1);
    addLog(`✅ ${t('Update_Installer_Started', 'Instalador verificado e iniciado')} (v${pendingUpdate.version}, ${mb} MB)`);
    setUpdateButtonsState(true, t('Update_Installer_Started', 'Instalador iniciado'), true);
    const popup = el<HTMLDivElement>('#update-popup');
    if (popup) setTimeout(() => popup.remove(), 4000);
    addLog(t('Update_Restarting', 'O app será fechado para permitir a instalação.'));
    setTimeout(() => invoke('quit_app').catch(() => undefined), 2500);
  } catch (err) {
    addLog('❌ ' + String(err));
    const fallback = downloadedVersion === pendingUpdate.version
      ? t('Update_Install_Ready', `Instalar v${pendingUpdate.version} agora`)
      : t('Update_Install', 'Atualizar agora');
    setUpdateButtonsState(false, fallback);
  }
}

async function autoDownloadPendingUpdate(): Promise<void> {
  if (!pendingUpdate?.version || !pendingUpdate.installer_url || !pendingUpdate.sha256) return;
  if (downloadingUpdate || downloadedVersion === pendingUpdate.version) return;
  const targetVersion = pendingUpdate.version;
  downloadingUpdate = true;
  setUpdateButtonsState(true, t('Update_Downloading', `Baixando v${targetVersion}...`));
  addLog(`⬇️ [Updater] ${t('Update_Auto_Downloading', 'Baixando atualização automaticamente do GitHub')}: v${targetVersion}`);
  try {
    const outcome = await invoke<{ bytes_downloaded: number; installer_path: string; launched: boolean }>('download_update', {
      version: targetVersion,
      installerUrl: pendingUpdate.installer_url,
      sha256: pendingUpdate.sha256,
    });
    downloadedVersion = targetVersion;
    const mb = (outcome.bytes_downloaded / 1_048_576).toFixed(1);
    const readyLabel = t('Update_Install_Ready', `Instalar v${targetVersion} agora`);
    setUpdateButtonsState(false, readyLabel);
    addLog(`✅ [Updater] ${t('Update_Downloaded_Ready', `v${targetVersion} baixada e verificada (${mb} MB). Clique no botão do console ou do aviso para instalar.`)}`);
  } catch (err) {
    addLog(`⚠️ [Updater] ${t('Update_Auto_Download_Failed', 'Falha no download automático')}: ${String(err)}`);
    setUpdateButtonsState(false, t('Update_Install', 'Baixar e instalar'));
  } finally {
    downloadingUpdate = false;
  }
}

function renderUpdateBanner(): void {
  // Popup discreto no canto: só aparece quando há versão nova; fecha com ×.
  const existing = el<HTMLDivElement>('#update-popup');
  if (existing) existing.remove();
  if (!pendingUpdate?.available || !pendingUpdate.version) return;
  if (sessionStorage.getItem('update-dismissed') === pendingUpdate.version) return;
  const canInstall = Boolean(pendingUpdate.installer_url && pendingUpdate.sha256);
  const isReady = downloadedVersion === pendingUpdate.version;
  const actionLabel = downloadingUpdate
    ? t('Update_Downloading', `Baixando v${pendingUpdate.version}...`)
    : isReady
      ? t('Update_Install_Ready', `Instalar v${pendingUpdate.version} agora`)
      : t('Update_Install', 'Atualizar agora');
  const popup = document.createElement('div');
  popup.id = 'update-popup';
  popup.className = 'update-popup';
  popup.innerHTML = `
    <div class="update-popup-head">
      <strong>🚀 ${t('Update_Available', 'Nova versão disponível')}: v${pendingUpdate.version}</strong>
      <button class="update-popup-close" id="btn-update-close" title="Fechar">×</button>
    </div>
    <p class="update-popup-notes">${(pendingUpdate.changelog || '').slice(0, 320)}</p>
    <div class="update-popup-actions">
      <button class="btn btn-secondary btn-sm" id="btn-update-later" type="button">${t('Update_Later', 'Depois')}</button>
      ${canInstall
        ? `<button class="btn btn-primary btn-sm" id="btn-apply-update" type="button" ${downloadingUpdate ? 'disabled' : ''}>${actionLabel}</button>`
        : `<button class="btn btn-primary btn-sm" id="btn-update-open-release" type="button">${t('Update_Open_Release', 'Abrir página da release')}</button>`}
    </div>`;
  document.body.appendChild(popup);
  el<HTMLButtonElement>('#btn-update-close')?.addEventListener('click', () => { sessionStorage.setItem('update-dismissed', pendingUpdate!.version || ''); popup.remove(); });
  el<HTMLButtonElement>('#btn-update-later')?.addEventListener('click', () => { sessionStorage.setItem('update-dismissed', pendingUpdate!.version || ''); popup.remove(); });
  if (canInstall) {
    el<HTMLButtonElement>('#btn-apply-update')?.addEventListener('click', () => applyPendingUpdate());
  } else {
    el<HTMLButtonElement>('#btn-update-open-release')?.addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = 'https://github.com/victorcatto/Capivara-Booster/releases/latest';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
      popup.remove();
    });
  }
}

async function checkUpdates(silent: boolean): Promise<void> {
  try {
    const result = await invoke<{ available: boolean; version: string | null; installer_url: string | null; sha256: string | null; changelog: string | null }>('check_updates');
    if (result.available && result.version) {
      pendingUpdate = result;
      const canInstall = Boolean(result.installer_url && result.sha256);
      const initialLabel = downloadedVersion === result.version
        ? t('Update_Install_Ready', `Instalar v${result.version} agora`)
        : t('Update_Install_Action', `Baixar e instalar v${result.version}`);
      consoleUpdateBtn = addLogAction(
        `🚀 ${t('Update_Available', 'Nova versão disponível')}: v${result.version}`,
        canInstall ? initialLabel : t('Update_Open_Release', 'Abrir página da release'),
        () => {
          if (canInstall) return applyPendingUpdate();
          window.open('https://github.com/victorcatto/Capivara-Booster/releases/latest', '_blank', 'noopener,noreferrer');
        }
      );
      renderUpdateBanner();
      if (canInstall) {
        void autoDownloadPendingUpdate();
      } else {
        addLog(`🔗 ${t('Update_Link', 'Baixar ou ver detalhes da versão')}: https://github.com/victorcatto/Capivara-Booster/releases/latest`);
      }
    } else if (!silent) {
      pendingUpdate = null;
      downloadedVersion = null;
      consoleUpdateBtn = null;
      renderUpdateBanner();
      addLog('✅ ' + t('Up_To_Date', 'Aplicativo atualizado'));
    }
  } catch (e) {
    if (!silent) addLog('⚠️ ' + String(e));
  }
}

async function boot(): Promise<void> {
  await loadI18n();
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((elx) => {
    const key = (elx as HTMLElement).dataset.i18n as string;
    elx.textContent = t(key, elx.dataset.i18nFallback);
  });

  setupConsoleToggle();
  setupLanguageSwitch();
  await refreshAuth();
  renderAuth();

  document.querySelectorAll('.nav-item').forEach((n) => {
    n.addEventListener('click', () => navigate((n as HTMLElement).dataset.view as string));
  });
  const app = el<HTMLElement>('#app');
  const navToggle = el<HTMLButtonElement>('#mobile-nav-toggle');
  const navBackdrop = el<HTMLButtonElement>('#mobile-nav-backdrop');
  const closeMobileNav = () => {
    app?.classList.remove('mobile-nav-open');
    navToggle?.setAttribute('aria-expanded', 'false');
  };
  navToggle?.addEventListener('click', () => {
    const isOpen = app?.classList.toggle('mobile-nav-open') ?? false;
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navBackdrop?.addEventListener('click', closeMobileNav);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMobileNav();
  });

  el<HTMLButtonElement>('#btn-check-updates')?.addEventListener('click', () => checkUpdates(false));
  el<HTMLButtonElement>('#btn-apply-update')?.addEventListener('click', () => applyPendingUpdate());

  // Auto-update silencioso ao abrir (sem bloqueio)
  setTimeout(() => checkUpdates(true), 2500);

  // Versão do app no sidebar: comando Rust dedicado (getVersion do plugin pode
  // não estar exposto em com build sem plugin-app; o comando é à prova de falha).
  try {
    const version = await invoke<string>('get_app_version');
    const badge = document.querySelector('[data-app-version]');
    if (badge && version) badge.textContent = `v${version} Rust Edition`;
  } catch { /* fallback: mantém o texto do HTML */ }

  window.addEventListener('language-changed', () => {
    document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((elx) => {
      const key = (elx as HTMLElement).dataset.i18n as string;
      elx.textContent = t(key, elx.dataset.i18nFallback);
    });
    renderUpdateBanner();
    navigate(currentView);
  });

  await navigate('dashboard');
  refreshLogs();
}

boot();
