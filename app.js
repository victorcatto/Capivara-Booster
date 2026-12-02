const REPO = "victorcatto/Capivara-Booster";
const INSTALLER = "CapivaraBooster-Setup.exe";
const LATEST_URL = "https://github.com/" + REPO + "/releases/latest/download/" + INSTALLER;

const I18N = {
  "pt-BR": {
    nav_features: "Recursos",
    nav_games: "Jogos",
    nav_telemetry: "Telemetria",
    nav_notes: "Patch notes",
    nav_download_link: "Download",
    nav_download: "Baixar grátis",
    hero_title: "Latência baixa, mira estável, jogo liso.",
    hero_sub: "Otimização segura para Windows 10 e 11: timers de 0,5 ms, plano de energia certo, limpeza de cache e shaders e rollback em 1 clique. Feito para CS2, Path of Exile 2 e League of Legends.",
    hero_download: "Baixar para Windows",
    hero_source: "Ver código fonte",
    hero_note: "Instalador oficial. Se o SmartScreen avisar, clique em Mais informações e em Executar assim mesmo. Confira o SHA-256 na página da release.",
    stat_timer: "resolução de timer",
    stat_rollback: "rollback seguro",
    stat_free: "grátis e open source",
    features_kicker: "Pilares do app",
    features_title: "O que o Capivara Booster faz",
    features_sub: "Quatro pilares, tudo reversível e com ponto de restauração antes de aplicar.",
    f1_title: "Sistema e energia",
    f1_desc: "Dynamic Tick ajustado, MMCSS, prioridade Win32, filas de mouse e teclado, HAGS, ASPM e plano Ultimate Performance. Cada ajuste com reversão.",
    f2_title: "Limpeza inteligente",
    f2_desc: "Temp, Prefetch, Windows Update, DNS e shaders DirectX, NVIDIA e AMD medidos em paralelo. Botão Procurar cache mostra o tamanho antes de limpar.",
    f3_title: "Rollback seguro",
    f3_desc: "Snapshot transacional antes de cada aplicação, backup de .ini e .cfg e botão Restaurar Padrão que limpa resquícios de versões antigas.",
    f4_title: "Arquitetura modular v3",
    f4_desc: "Motor em Rust com módulos por jogo e por sistema: CS2, PoE, LoL, drivers, limpeza, energia e relatório. Base pronta para crescer sem quebrar o que já funciona.",
    games_kicker: "Jogos suportados",
    games_title: "Perfis prontos para o seu jogo",
    games_sub: "Detecção automática da instalação, backup antes de mudar e boost do processo ao vivo.",
    g1_desc: "autoexec.cfg competitivo, launch options, prioridade por IFEO, exclusões no Defender, limpeza do shader cache e timer de 0,5 ms. Vídeo e gráficos intactos.",
    g2_desc: "Perfil da engine GGG com DLSS Quality, ReBAR e AutoHDR, global illumination no baixo, som enxuto e limpeza segura do ShaderCacheD3D12 e Vulkan.",
    g3_desc: "Detecção em cascata do Riot Client, prioridade só no Game League of Legends.exe, preservação total do Vanguard e ajuste seguro do game.cfg.",
    games_more: "Ver lista completa no README",
    notes_kicker: "Patch notes",
    notes_title: "O que mudou",
    notes_sub: "A versão atual em destaque e a anterior para comparar. Sem duplicar idioma: a página mostra só o seu.",
    notes_loading: "Carregando patch notes...",
    dl_title: "Pronto para reduzir sua latência?",
    dl_sub: "Um instalador, Windows 10 e 11 64 bits, sem dependências.",
    dl_plat: "Windows 10 / 11 64 bits - WebView2 já incluído no Windows atualizado",
    dl_copy: "Copiar link",
    dl_copied: "Link copiado",
    cta_download: "Baixar Capivara Booster",
    how1_title: "Baixe e instale",
    how1_desc: "Execute o instalador oficial. Um único executável em Rust, sem barras extras.",
    how2_title: "Crie conta e proteja",
    how2_desc: "O login é obrigatório. O app cria ponto de restauração e snapshot antes de tudo.",
    how3_title: "Aplique e jogue",
    how3_desc: "Escolha o perfil do seu jogo. O console confirma cada etapa com OK. Reversão em 1 clique.",
    q1: "É seguro?",
    a1: "Sim. Cada otimização cria ponto de restauração e snapshot, e pode ser revertida em um clique. O código é aberto no GitHub.",
    q2: "Preciso pagar?",
    a2: "Não. O Capivara Booster é gratuito e open source (MIT).",
    q3: "Funciona no meu Windows?",
    a3: "Windows 10 e 11, 64 bits, com WebView2, que já vem no Windows atualizado.",
    q4: "Por que o SmartScreen avisa?",
    a4: "Porque o instalador open source não tem assinatura de código paga. Confira o SHA-256 na página da release e execute mesmo assim.",
    q5: "Preciso de conta?",
    a5: "Sim, o login é obrigatório. Cadastro com provedores populares como Gmail, Outlook e Yahoo.",
    footer_safe: "Compatível com Windows 10 e 11 64 bits. O app nunca desativa antivírus nem mexe no Vanguard. Tudo com backup e reversão.",
    footer_releases: "Releases",
    footer_docs: "Documentação",
    tel_kicker: "Telemetria & Hot News",
    tel_title: "Status ao vivo dos servidores & patches",
    tel_sub: "Consultas diretas às APIs públicas da Riot, Data Dragon e Steam/Valve com transparência sobre limites do navegador (CORS e RTT HTTP).",
    tel_refresh: "Atualizar agora",
    tel_loading: "Coletando telemetria...",
    tel_disclaimer: "Nota: a latência no navegador mede RTT HTTPS aproximado; o app desktop mede TCP/ICMP direto.",
    tel_ping: "Latência (HTTPS RTT)",
    tel_version: "Versão / Patch",
    tel_players: "Players simultâneos",
    tel_news: "Hot News"
  },
  "en-US": {
    nav_features: "Features",
    nav_games: "Games",
    nav_telemetry: "Telemetry",
    nav_notes: "Patch notes",
    nav_download_link: "Download",
    nav_download: "Download free",
    hero_title: "Low latency, steady aim, smooth game.",
    hero_sub: "Safe tuning for Windows 10 and 11: 0.5 ms timers, the right power plan, cache and shader cleanup and 1-click rollback. Built for CS2, Path of Exile 2 and League of Legends.",
    hero_download: "Download for Windows",
    hero_source: "View source code",
    hero_note: "Official installer. If SmartScreen warns you, click More info and Run anyway. Check the SHA-256 on the release page.",
    stat_timer: "timer resolution",
    stat_rollback: "safe rollback",
    stat_free: "free and open source",
    features_kicker: "App pillars",
    features_title: "What Capivara Booster does",
    features_sub: "Four pillars, everything reversible with a restore point before applying.",
    f1_title: "System and power",
    f1_desc: "Tuned Dynamic Tick, MMCSS, Win32 priority, mouse and keyboard queues, HAGS, ASPM and Ultimate Performance plan. Every tweak reversible.",
    f2_title: "Smart cleanup",
    f2_desc: "Temp, Prefetch, Windows Update, DNS and DirectX, NVIDIA and AMD shaders measured in parallel. The Scan cache button shows size before cleaning.",
    f3_title: "Safe rollback",
    f3_desc: "Transactional snapshot before each apply, .ini and .cfg backups and a Restore Defaults button that clears leftovers from older versions.",
    f4_title: "Modular v3 architecture",
    f4_desc: "Rust engine with per game and per system modules: CS2, PoE, LoL, drivers, cleanup, power and report. A base ready to grow without breaking what works.",
    games_kicker: "Supported games",
    games_title: "Profiles ready for your game",
    games_sub: "Automatic install detection, backup before changes and live process boost.",
    g1_desc: "Competitive autoexec.cfg, launch options, IFEO priority, Defender exclusions, shader cache cleanup and 0.5 ms timer. Video and graphics left untouched.",
    g2_desc: "GGG engine profile with DLSS Quality, ReBAR and AutoHDR, low global illumination, lean audio and safe ShaderCacheD3D12 and Vulkan cleanup.",
    g3_desc: "Cascading Riot Client detection, priority only on Game League of Legends.exe, full Vanguard preservation and safe game.cfg tuning.",
    games_more: "See the full list in the README",
    notes_kicker: "Patch notes",
    notes_title: "What changed",
    notes_sub: "The current version highlighted and the previous one to compare. No duplicated language: the page shows only yours.",
    notes_loading: "Loading patch notes...",
    dl_title: "Ready to lower your latency?",
    dl_sub: "One installer, Windows 10 and 11 64-bit, no dependencies.",
    dl_plat: "Windows 10 / 11 64-bit - WebView2 already included in updated Windows",
    dl_copy: "Copy link",
    dl_copied: "Link copied",
    cta_download: "Download Capivara Booster",
    how1_title: "Download and install",
    how1_desc: "Run the official installer. A single Rust executable, no bundled extras.",
    how2_title: "Create account and protect",
    how2_desc: "Login is required. The app creates a restore point and snapshot before anything.",
    how3_title: "Apply and play",
    how3_desc: "Pick your game profile. The console confirms each step with OK. 1-click revert.",
    q1: "Is it safe?",
    a1: "Yes. Every optimization creates a restore point and snapshot, and reverts in one click. The code is open on GitHub.",
    q2: "Is it free?",
    a2: "Yes, it is free. Capivara Booster is free and open source (MIT).",
    q3: "Does it work on my Windows?",
    a3: "Windows 10 and 11, 64-bit, with WebView2, already included in updated Windows.",
    q4: "Why does SmartScreen warn me?",
    a4: "Because the open source installer has no paid code signature. Check the SHA-256 on the release page and run it anyway.",
    q5: "Do I need an account?",
    a5: "Yes, login is required. Sign up with popular providers such as Gmail, Outlook and Yahoo.",
    footer_safe: "Compatible with Windows 10 and 11 64-bit. The app never disables antivirus nor touches Vanguard. Everything with backup and revert.",
    footer_releases: "Releases",
    footer_docs: "Docs",
    tel_kicker: "Telemetry & Hot News",
    tel_title: "Live server status & patch feed",
    tel_sub: "Direct queries to public Riot, Data Dragon and Steam/Valve APIs with full transparency on browser limits (CORS and HTTPS RTT).",
    tel_refresh: "Refresh now",
    tel_loading: "Collecting telemetry...",
    tel_disclaimer: "Note: browser latency measures approximate HTTPS RTT; the desktop app measures direct TCP/ICMP.",
    tel_ping: "Latency (HTTPS RTT)",
    tel_version: "Version / Patch",
    tel_players: "Concurrent players",
    tel_news: "Hot News"
  }
};

let lang = "pt-BR";
let lastReleases = [];
let activeRegion = "br";
const telemetryCache = {};

const REGION_CONFIG = {
  br: { lol: "br1", val: "br", label: "BR / SA", probe: "https://lol.secure.dyn.riotcdn.net/channels/public/x/status/br1.json" },
  na: { lol: "na1", val: "na", label: "NA", probe: "https://lol.secure.dyn.riotcdn.net/channels/public/x/status/na1.json" },
  eu: { lol: "euw1", val: "eu", label: "EU", probe: "https://lol.secure.dyn.riotcdn.net/channels/public/x/status/euw1.json" }
};

function applyLang(next) {
  lang = next === "en-US" ? "en-US" : "pt-BR";
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const value = I18N[lang][key];
    if (value) el.textContent = value;
  });
  document.getElementById("lang-pt").classList.toggle("active", lang === "pt-BR");
  document.getElementById("lang-en").classList.toggle("active", lang === "en-US");
  try { localStorage.setItem("capivara-lang", lang); } catch (e) {}
  renderNotes(lastReleases);
  if (typeof renderTelemetryCache === "function") renderTelemetryCache();
}

document.getElementById("lang-pt").addEventListener("click", () => applyLang("pt-BR"));
document.getElementById("lang-en").addEventListener("click", () => applyLang("en-US"));

/* Menu mobile animado */
const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    })
  );
}

/* Barra de progresso de rolagem com rAF */
const progress = document.getElementById("scroll-progress");
let progressQueued = false;
function updateProgress() {
  progressQueued = false;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
  progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
}
window.addEventListener("scroll", () => {
  if (!progressQueued) { progressQueued = true; requestAnimationFrame(updateProgress); }
}, { passive: true });
updateProgress();

/* Grade de partículas do hero: 60fps, sem layout thrash */
(function heroCanvas() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  let dots = [];
  let running = true;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const count = Math.min(90, Math.floor(rect.width / 14));
    dots = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.0006,
      vy: (Math.random() - 0.5) * 0.0006,
      mint: Math.random() > 0.5
    }));
  }

  function frame() {
    if (!running) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    /* grade sutil */
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    const step = Math.max(28, w / 34);
    ctx.beginPath();
    for (let x = step / 2; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = step / 2; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
    /* partículas */
    for (const d of dots) {
      d.x = (d.x + d.vx + 1) % 1;
      d.y = (d.y + d.vy + 1) % 1;
      ctx.beginPath();
      ctx.arc(d.x * w, d.y * h, d.r * (window.devicePixelRatio || 1), 0, Math.PI * 2);
      ctx.fillStyle = d.mint ? "rgba(0,229,153,0.55)" : "rgba(0,209,255,0.5)";
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { running = false; }
    else if (!running) { running = true; requestAnimationFrame(frame); }
  });
  requestAnimationFrame(frame);
})();

/* Revelação por rolagem com stagger */
function observeReveals() {
  const els = document.querySelectorAll(".reveal");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach((el) => el.classList.add("visible"));
    return;
  }
  const cards = document.querySelectorAll(".grid .card");
  cards.forEach((el, i) => { el.style.transitionDelay = ((i % 4) * 70) + "ms"; });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach((el) => observer.observe(el));
}

/* Patch notes: API do GitHub + version.json + fallback local, 1 idioma por vez */
function pickLangBlock(body) {
  const lines = String(body || "").replace(/\r/g, "").split("\n");
  const isEN = lang === "en-US";
  const out = [];
  let block = null;
  for (const line of lines) {
    const header = line.match(/^(?:#{1,3}\s*)?\[?(EN-US|PT-BR|EN|PT)\]?[:.]?\s*$/i);
    if (header) {
      block = header[1].toUpperCase().startsWith("EN") ? "EN" : "PT";
      continue;
    }
    if (/^#\s+Capivara Booster\b/i.test(line.trim())) continue;
    if (block === null) { out.push(line); continue; }
    if ((isEN && block === "EN") || (!isEN && block === "PT")) out.push(line);
  }
  return out.join("\n").trim() || body.trim();
}

function mdToHtml(text) {
  const esc = text.replace(/[<>&"]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[ch]));
  const lines = esc.split("\n");
  let html = "";
  let inList = false;
  for (const line of lines) {
    const item = line.match(/^\s*[-*]\s+(.*)$/);
    const head = line.match(/^(#{1,3})\s+(.*)$/);
    if (item) {
      if (!inList) { html += "<ul>"; inList = true; }
      html += "<li>" + item[1] + "</li>";
    } else {
      if (inList) { html += "</ul>"; inList = false; }
      if (head) html += "<p><strong>" + head[2] + "</strong></p>";
      else if (line.trim() === "") html += "";
      else html += "<p>" + line + "</p>";
    }
  }
  if (inList) html += "</ul>";
  return html;
}

function formatReleaseDate(raw) {
  const d = new Date(raw || Date.now());
  return Number.isNaN(d.getTime()) ? String(raw || "") : d.toLocaleDateString(lang === "pt-BR" ? "pt-BR" : "en-US");
}

function noteCard(rel, isLatest) {
  const date = formatReleaseDate(rel.published_at || rel.date);
  const body = pickLangBlock(rel.body || (rel.notes || []).join("\n"));
  const asset = rel.assets && rel.assets.find((a) => a.name === INSTALLER);
  const dlUrl = asset ? asset.browser_download_url : LATEST_URL;
  const ghUrl = rel.html_url || rel.url || ("https://github.com/" + REPO + "/releases/tag/" + (rel.tag_name || ""));
  const badge = isLatest
    ? (lang === "pt-BR" ? "Última versão" : "Latest release")
    : (lang === "pt-BR" ? "Versão anterior" : "Previous release");
  return "<article class='note'>" +
    "<div class='note-head'>" +
      "<div class='note-title-group'>" +
        "<span class='note-version mono'>" + escapeHtml(rel.tag_name || "") + "</span>" +
        "<span class='note-badge mono'>" + badge + "</span>" +
        "<span class='note-date mono'>" + escapeHtml(date) + "</span>" +
      "</div>" +
      "<div class='note-actions'>" +
        "<a class='note-link' href='" + escapeHtml(ghUrl) + "' target='_blank' rel='noopener noreferrer'>GitHub</a>" +
        "<a class='note-download' href='" + escapeHtml(dlUrl) + "' rel='noopener'>" + (lang === "pt-BR" ? "Baixar instalador" : "Download installer") + "</a>" +
      "</div>" +
    "</div>" +
    "<div class='note-body'>" + mdToHtml(body.slice(0, 2600)) + "</div>" +
  "</article>";
}

function renderNotes(releases) {
  const host = document.getElementById("notes-list");
  if (!host) return;
  if (!releases || releases.length === 0) {
    host.innerHTML = "<p class='text-muted'>" + I18N[lang].notes_loading + "</p>";
    return;
  }
  const tabCurrent = document.getElementById("tab-current");
  const tabPrev = document.getElementById("tab-prev");
  const showFirst = !tabPrev || !tabPrev.classList.contains("active");
  const rel = showFirst ? releases[0] : (releases[1] || releases[0]);
  if (tabCurrent) tabCurrent.textContent = releases[0].tag_name || "v3.0.7";
  if (tabPrev) tabPrev.textContent = (releases[1] && releases[1].tag_name) || "v3.0.6";
  host.innerHTML = noteCard(rel, showFirst);
}

function applyReleaseVersionUi(tag, dateRaw, installerUrl, sha256) {
  const ver = tag && tag.startsWith("v") ? tag : "v" + (tag || "3.0.7");
  const formattedDate = formatReleaseDate(dateRaw);
  const heroVersion = document.getElementById("hero-version");
  const heroDate = document.getElementById("hero-date");
  const dlVersion = document.getElementById("dl-version");
  const dlHash = document.getElementById("dl-hash");
  const mockVer = document.getElementById("mock-version");
  const sub = document.getElementById("cta-hero-sub");
  if (heroVersion) heroVersion.textContent = ver;
  if (heroDate && formattedDate) heroDate.textContent = formattedDate;
  if (dlVersion) dlVersion.textContent = ver + (formattedDate ? " - " + formattedDate : "");
  if (dlHash && sha256) dlHash.textContent = "sha256: " + sha256;
  if (mockVer) mockVer.textContent = ver;
  if (sub) sub.textContent = ver + " - 64 bits";
  const url = installerUrl || LATEST_URL;
  ["cta-nav", "cta-hero", "cta-bottom"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = url;
  });
}

async function loadReleases() {
  // 1) Carrega fallback local imediato (sem rate-limit)
  try {
    const local = await fetch("releases-data.json", { cache: "no-store" });
    if (local.ok) {
      const data = await local.json();
      lastReleases = data.map((d) => ({
        tag_name: d.tag, html_url: d.url, published_at: d.date,
        body: (d.notes || []).join("\n"),
        assets: d.installer ? [{ name: INSTALLER, browser_download_url: d.installer }] : []
      }));
    }
  } catch (e) {}

  // 2) Consulta version.json no raw.githubusercontent (sem rate-limit da API GitHub)
  let manifestSha = null;
  try {
    const vRes = await fetch("https://raw.githubusercontent.com/" + REPO + "/main/version.json", { cache: "no-store" });
    if (vRes.ok) {
      const manifest = await vRes.json();
      manifestSha = manifest.sha256 || null;
      const mTag = "v" + String(manifest.version || "").replace(/^v/i, "");
      if (manifest.version && (!lastReleases[0] || lastReleases[0].tag_name !== mTag)) {
        lastReleases.unshift({
          tag_name: mTag,
          html_url: "https://github.com/" + REPO + "/releases/tag/" + mTag,
          published_at: manifest.releaseDate,
          body: manifest.changelog || "",
          assets: manifest.installerUrl ? [{ name: INSTALLER, browser_download_url: manifest.installerUrl }] : []
        });
      }
      applyReleaseVersionUi(mTag, manifest.releaseDate, manifest.installerUrl, manifestSha);
    }
  } catch (e) {}

  // 3) Se houver API do GitHub disponível, enriquece com os dados oficiais
  try {
    const res = await fetch("https://api.github.com/repos/" + REPO + "/releases?per_page=2", { cache: "no-store" });
    if (res.ok) {
      const ghReleases = await res.json();
      if (Array.isArray(ghReleases) && ghReleases.length > 0) lastReleases = ghReleases;
    }
  } catch (e) {}

  if (lastReleases.length > 0) {
    const latest = lastReleases[0];
    const asset = latest.assets && latest.assets.find((a) => a.name === INSTALLER);
    applyReleaseVersionUi(latest.tag_name, latest.published_at, asset ? asset.browser_download_url : LATEST_URL, manifestSha);
  }
  renderNotes(lastReleases);
}

document.getElementById("tab-current").addEventListener("click", () => {
  document.getElementById("tab-current").classList.add("active");
  document.getElementById("tab-prev").classList.remove("active");
  renderNotes(lastReleases);
});
document.getElementById("tab-prev").addEventListener("click", () => {
  document.getElementById("tab-prev").classList.add("active");
  document.getElementById("tab-current").classList.remove("active");
  renderNotes(lastReleases);
});

document.getElementById("btn-copy-link").addEventListener("click", async (ev) => {
  const btn = ev.currentTarget;
  const url = document.getElementById("cta-bottom").href || LATEST_URL;
  try {
    await navigator.clipboard.writeText(url);
    btn.textContent = I18N[lang].dl_copied;
    btn.classList.add("active");
  } catch (e) {
    btn.textContent = url;
  }
  setTimeout(() => { btn.textContent = I18N[lang].dl_copy; }, 2200);
});

const saved = (() => { try { return localStorage.getItem("capivara-lang"); } catch (e) { return null; } })();
const browser = navigator.language || "pt-BR";
applyLang(saved || (browser.toLowerCase().startsWith("pt") ? "pt-BR" : "en-US"));
observeReveals();
loadReleases();

/* Telemetria em Tempo Real & Hot News */
function animateMetric(el, text) {
  if (!el) return;
  el.textContent = text;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.classList.remove("metric-flash");
  void el.offsetWidth;
  el.classList.add("metric-flash");
}

async function fetchWithTimeout(url, options = {}, ms = 6500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url) {
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

async function fetchSteamJson(steamUrl) {
  try {
    return await fetchJson(steamUrl);
  } catch (_) {
    const proxied = "https://api.allorigins.win/raw?url=" + encodeURIComponent(steamUrl);
    const res = await fetchWithTimeout(proxied, {}, 3500);
    if (!res.ok) throw new Error("Proxy HTTP " + res.status);
    return res.json();
  }
}

async function probeHttpsRtt(url) {
  const attempts = [0, 1].map(async (i) => {
    const t0 = performance.now();
    await fetchWithTimeout(url + (url.includes("?") ? "&" : "?") + "_t=" + Date.now() + i, { mode: "no-cors" }, 3000);
    return Math.round(performance.now() - t0);
  });
  const settled = await Promise.allSettled(attempts);
  const samples = settled.filter((r) => r.status === "fulfilled").map((r) => r.value);
  if (samples.length === 0) return null;
  samples.sort((a, b) => a - b);
  return samples[0];
}

function escapeHtml(s) {
  return String(s).replace(/[<>&"]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[ch]));
}

function setCardData(game, data) {
  telemetryCache[game] = data;
  const card = document.querySelector('.telemetry-card[data-game="' + game + '"]');
  if (!card) return;
  const isPt = lang === "pt-BR";
  const statusEl = card.querySelector("[data-tel-status]");
  if (statusEl) {
    statusEl.className = "status-pill mono " + data.statusClass;
    statusEl.textContent = isPt ? data.statusPt : data.statusEn;
  }
  const shardEl = card.querySelector("[data-tel-shard]");
  if (shardEl && data.shard) shardEl.textContent = data.shard;
  animateMetric(card.querySelector("[data-tel-ping]"), data.ping);
  animateMetric(card.querySelector("[data-tel-version]"), isPt ? data.versionPt : data.versionEn);
  animateMetric(card.querySelector("[data-tel-players]"), isPt ? data.playersPt : data.playersEn);
  const newsEl = card.querySelector("[data-tel-news]");
  if (newsEl) {
    const items = isPt ? data.newsPt : data.newsEn;
    newsEl.innerHTML = items.map((item) =>
      "<li><a href='" + escapeHtml(item.url) + "' target='_blank' rel='noopener noreferrer'>" + escapeHtml(item.title) + "</a></li>"
    ).join("");
  }
  const srcEl = card.querySelector("[data-tel-source]");
  if (srcEl) srcEl.textContent = isPt ? data.sourcePt : data.sourceEn;
}

function renderTelemetryCache() {
  Object.keys(telemetryCache).forEach((g) => setCardData(g, telemetryCache[g]));
}

function formatPlayers(n) {
  return typeof n === "number" && Number.isFinite(n) ? n.toLocaleString(lang === "pt-BR" ? "pt-BR" : "en-US") : null;
}

async function fetchSteamTelemetry(game, appId, fallbackUrl, fallbackLabelPt, fallbackLabelEn) {
  const [playersRes, newsRes, rtt] = await Promise.allSettled([
    fetchSteamJson("https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=" + appId),
    fetchSteamJson("https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=" + appId + "&count=3&maxlength=120"),
    probeHttpsRtt("https://store.steampowered.com/favicon.ico")
  ]);

  const count = playersRes.status === "fulfilled" ? playersRes.value?.response?.player_count : null;
  const formatted = formatPlayers(count);
  const items = newsRes.status === "fulfilled" ? (newsRes.value?.appnews?.newsitems || []) : [];
  const latestTitle = items[0]?.title || null;
  const pingMs = rtt.status === "fulfilled" ? rtt.value : null;

  const newsList = items.length > 0
    ? items.slice(0, 2).map((n) => ({ title: n.title, url: n.url }))
    : [{ title: fallbackLabelPt, url: fallbackUrl }];
  const newsListEn = items.length > 0
    ? items.slice(0, 2).map((n) => ({ title: n.title, url: n.url }))
    : [{ title: fallbackLabelEn, url: fallbackUrl }];

  setCardData(game, {
    statusClass: items.length > 0 || formatted ? "status-online" : "status-warn",
    statusPt: items.length > 0 || formatted ? "Online" : "Parcial (CORS)",
    statusEn: items.length > 0 || formatted ? "Online" : "Partial (CORS)",
    ping: pingMs !== null ? "~" + pingMs + " ms" : "N/A",
    versionPt: latestTitle ? latestTitle.slice(0, 32) : "Ver Steam News",
    versionEn: latestTitle ? latestTitle.slice(0, 32) : "See Steam News",
    playersPt: formatted || "Bloqueado (CORS)",
    playersEn: formatted || "Blocked (CORS)",
    newsPt: newsList,
    newsEn: newsListEn,
    sourcePt: game === "poe2" ? "Fonte: Steam Web API (somente PC Steam; cliente GGG/consoles não inclusos)" : "Fonte: Steam Web API (AppID " + appId + ")",
    sourceEn: game === "poe2" ? "Source: Steam Web API (Steam PC only; GGG standalone/consoles excluded)" : "Source: Steam Web API (AppID " + appId + ")"
  });
}

async function fetchLolTelemetry(regionKey) {
  const cfg = REGION_CONFIG[regionKey];
  const statusUrl = "https://lol.secure.dyn.riotcdn.net/channels/public/x/status/" + cfg.lol + ".json";
  const [statusRes, verRes, rtt] = await Promise.allSettled([
    fetchJson(statusUrl),
    fetchJson("https://ddragon.leagueoflegends.com/api/versions.json"),
    probeHttpsRtt(statusUrl)
  ]);

  const statusData = statusRes.status === "fulfilled" ? statusRes.value : null;
  const incidents = statusData?.incidents || [];
  const maints = statusData?.maintenances || [];
  const hasWarn = incidents.length > 0 || maints.length > 0;
  const versions = verRes.status === "fulfilled" && Array.isArray(verRes.value) ? verRes.value : [];
  const pingMs = rtt.status === "fulfilled" ? rtt.value : null;

  const notices = [...incidents, ...maints].slice(0, 2).map((item) => {
    const titleObj = (item.titles || []).find((x) => x.locale === "pt_BR" || x.locale === "en_US") || item.titles?.[0];
    return { title: titleObj?.content || "Riot Service Notice", url: "https://status.riotgames.com/lol?region=" + cfg.lol };
  });

  const fallbackNewsPt = [{ title: "Notas de Atualização oficiais do League of Legends", url: "https://www.leagueoflegends.com/pt-br/news/game-updates/" }];
  const fallbackNewsEn = [{ title: "Official League of Legends Patch Notes", url: "https://www.leagueoflegends.com/en-us/news/game-updates/" }];

  setCardData("lol", {
    shard: "Riot · " + cfg.lol.toUpperCase(),
    statusClass: !statusData ? "status-warn" : (hasWarn ? "status-warn" : "status-online"),
    statusPt: !statusData ? "Indisponível" : (hasWarn ? "Com avisos" : "Online"),
    statusEn: !statusData ? "Unavailable" : (hasWarn ? "Notices" : "Online"),
    ping: pingMs !== null ? "~" + pingMs + " ms" : "N/A",
    versionPt: versions[0] || "Indisponível",
    versionEn: versions[0] || "Unavailable",
    playersPt: "API pública N/A",
    playersEn: "Public API N/A",
    newsPt: notices.length > 0 ? notices : fallbackNewsPt,
    newsEn: notices.length > 0 ? notices : fallbackNewsEn,
    sourcePt: "Fonte: Riot Status API + Data Dragon (Riot não divulga players simultâneos)",
    sourceEn: "Source: Riot Status API + Data Dragon (Riot does not expose live player count)"
  });
}

async function fetchValorantTelemetry(regionKey) {
  const cfg = REGION_CONFIG[regionKey];
  const statusUrl = "https://valorant.secure.dyn.riotcdn.net/channels/public/x/status/" + cfg.val + ".json";
  const [statusRes, verRes, rtt] = await Promise.allSettled([
    fetchJson(statusUrl),
    fetchJson("https://valorant-api.com/v1/version"),
    probeHttpsRtt(statusUrl)
  ]);

  const statusData = statusRes.status === "fulfilled" ? statusRes.value : null;
  const incidents = statusData?.incidents || [];
  const maints = statusData?.maintenances || [];
  const hasWarn = incidents.length > 0 || maints.length > 0;
  const verStr = verRes.status === "fulfilled" ? (verRes.value?.data?.riotClientVersion || verRes.value?.data?.version) : null;
  const pingMs = rtt.status === "fulfilled" ? rtt.value : null;

  const notices = [...incidents, ...maints].slice(0, 2).map((item) => {
    const titleObj = (item.titles || []).find((x) => x.locale === "pt_BR" || x.locale === "en_US") || item.titles?.[0];
    return { title: titleObj?.content || "Riot Service Notice", url: "https://status.riotgames.com/valorant?region=" + cfg.val };
  });

  const fallbackNewsPt = [{ title: "Notas da Atualização oficiais do VALORANT", url: "https://playvalorant.com/pt-br/news/game-updates/" }];
  const fallbackNewsEn = [{ title: "Official VALORANT Patch Notes", url: "https://playvalorant.com/en-us/news/game-updates/" }];

  setCardData("valorant", {
    shard: "Riot · " + cfg.val.toUpperCase(),
    statusClass: !statusData ? "status-warn" : (hasWarn ? "status-warn" : "status-online"),
    statusPt: !statusData ? "Indisponível" : (hasWarn ? "Com avisos" : "Online"),
    statusEn: !statusData ? "Unavailable" : (hasWarn ? "Notices" : "Online"),
    ping: pingMs !== null ? "~" + pingMs + " ms" : "N/A",
    versionPt: verStr ? verStr.split("-").slice(0, 2).join("-") : "Indisponível",
    versionEn: verStr ? verStr.split("-").slice(0, 2).join("-") : "Unavailable",
    playersPt: "API pública N/A",
    playersEn: "Public API N/A",
    newsPt: notices.length > 0 ? notices : fallbackNewsPt,
    newsEn: notices.length > 0 ? notices : fallbackNewsEn,
    sourcePt: "Fonte: Riot Status API + valorant-api.com (Riot não divulga players simultâneos)",
    sourceEn: "Source: Riot Status API + valorant-api.com (Riot does not expose live player count)"
  });
}

async function loadTelemetry() {
  const btn = document.getElementById("btn-refresh-telemetry");
  const tsEl = document.getElementById("telemetry-updated");
  if (btn) btn.disabled = true;
  if (tsEl) tsEl.textContent = I18N[lang].tel_loading;

  try {
    await Promise.allSettled([
      fetchSteamTelemetry("cs2", 730, "https://store.steampowered.com/news/app/730", "Ver últimas notas do CS2 na Steam", "See latest CS2 news on Steam"),
      fetchLolTelemetry(activeRegion),
      fetchValorantTelemetry(activeRegion),
      fetchSteamTelemetry("poe2", 2694490, "https://pathofexile2.com/news", "Ver últimas notícias do Path of Exile 2", "See latest Path of Exile 2 news")
    ]);
    if (tsEl) {
      const now = new Date().toLocaleTimeString(lang === "pt-BR" ? "pt-BR" : "en-US");
      tsEl.textContent = (lang === "pt-BR" ? "Atualizado às " : "Updated at ") + now + " (" + REGION_CONFIG[activeRegion].label + ")";
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

document.querySelectorAll(".region-btn").forEach((b) => {
  b.addEventListener("click", () => {
    activeRegion = b.getAttribute("data-region") || "br";
    document.querySelectorAll(".region-btn").forEach((x) => x.classList.toggle("active", x === b));
    loadTelemetry();
  });
});

document.getElementById("btn-refresh-telemetry")?.addEventListener("click", () => loadTelemetry());
loadTelemetry();
