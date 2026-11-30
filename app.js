const REPO = "victorcatto/Capivara-Booster";
const INSTALLER = "CapivaraBooster-Setup.exe";
const LATEST_URL = "https://github.com/" + REPO + "/releases/latest/download/" + INSTALLER;

const I18N = {
  "pt-BR": {
    nav_features: "Recursos",
    nav_games: "Jogos",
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
    footer_docs: "Documentação"
  },
  "en-US": {
    nav_features: "Features",
    nav_games: "Games",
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
    footer_docs: "Docs"
  }
};

let lang = "pt-BR";
let lastReleases = [];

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

/* Patch notes: API do GitHub com fallback local, 1 idioma por vez */
function pickLangBlock(body) {
  const lines = body.split("\n");
  const isEN = lang === "en-US";
  const out = [];
  let block = null;
  for (const line of lines) {
    const header = line.match(/^\[?(EN-US|PT-BR|EN|PT)\]?[:.]?\s*$/i);
    if (header) {
      block = header[1].toUpperCase().startsWith("EN") ? "EN" : "PT";
      continue;
    }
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

function noteCard(rel) {
  const date = new Date(rel.published_at || rel.date || Date.now()).toLocaleDateString(lang === "pt-BR" ? "pt-BR" : "en-US");
  const body = pickLangBlock(rel.body || (rel.notes || []).join("\n"));
  const asset = rel.assets && rel.assets.find((a) => a.name === INSTALLER);
  const url = asset ? asset.browser_download_url : rel.html_url || rel.url;
  return "<article class='note'><div class='note-head'><span class='note-version'>" + rel.tag_name +
    "</span><span class='note-date'>" + date + "</span>" +
    "<a class='note-download' href='" + url + "' rel='noopener'>" +
    (lang === "pt-BR" ? "Pegar instalador" : "Get installer") + "</a></div>" +
    "<div class='note-body'>" + mdToHtml(body.slice(0, 2200)) + "</div></article>";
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
  if (tabCurrent) tabCurrent.textContent = releases[0].tag_name || "v3.0.0";
  if (tabPrev) tabPrev.textContent = (releases[1] && releases[1].tag_name) || "v2.5.0";
  host.innerHTML = noteCard(rel);
}

async function loadReleases() {
  try {
    const res = await fetch("https://api.github.com/repos/" + REPO + "/releases?per_page=2", { cache: "no-store" });
    if (res.ok) lastReleases = await res.json();
  } catch (e) {}
  if (!lastReleases || lastReleases.length === 0) {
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
  }
  const heroVersion = document.getElementById("hero-version");
  const heroDate = document.getElementById("hero-date");
  const dlVersion = document.getElementById("dl-version");
  if (lastReleases.length > 0) {
    const latest = lastReleases[0];
    heroVersion.textContent = latest.tag_name || "v3.0.0";
    heroDate.textContent = new Date(latest.published_at).toLocaleDateString(lang === "pt-BR" ? "pt-BR" : "en-US");
    if (dlVersion) dlVersion.textContent = (latest.tag_name || "v3.0.0") + " - " + new Date(latest.published_at).toLocaleDateString(lang === "pt-BR" ? "pt-BR" : "en-US");
    const asset = latest.assets && latest.assets.find((a) => a.name === INSTALLER);
    const url = asset ? asset.browser_download_url : LATEST_URL;
    ["cta-nav", "cta-hero", "cta-bottom"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = url;
    });
    const sub = document.getElementById("cta-hero-sub");
    if (sub) sub.textContent = (latest.tag_name || "v3.0.0") + " - 64 bits";
  } else {
    heroVersion.textContent = "v3.0.0";
    ["cta-nav", "cta-hero", "cta-bottom"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = LATEST_URL;
    });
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
