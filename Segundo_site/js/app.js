/* ==========================================================
   FIP TRADING COMMUNITY — lógica da página
   Para adicionar aulas, edite js/data.js (não este ficheiro).

   Guardado no navegador de cada visitante (localStorage):
     fip:list      aulas da "Minha lista"
     fip:watched   aulas assistidas (concluídas aos 80%)
     fip:progress  aulas em "Continuar assistindo"
     fip:code      código de acesso premium
   ========================================================== */
(function () {
  "use strict";

  const CFG = window.FIP_CONFIG;
  const CATEGORIES = window.FIP_CATEGORIES;
  const FOOTER = window.FIP_FOOTER || [];

  const KEY_LIST = "fip:list";
  const KEY_WATCHED = "fip:watched";
  const KEY_PROGRESS = "fip:progress";
  const KEY_CODE = "fip:code";

  const HERO_INTERVAL = 8000;     // troca do destaque do topo (ms)
  const MIN_CONTINUE_MS = 15000;  // tempo mínimo de visualização para entrar em "Continuar assistindo"
  const FINISH_RATIO = 0.8;       // a partir de 80% a aula conta como assistida
  const SAVE_EVERY_MS = 5000;     // de quanto em quanto tempo grava o progresso
  const SITE_NAME = "FIP Trading Community";

  const PREMIUM = !!(CFG.premiumApi && CFG.premiumApi.trim());
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Utilidades ---------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === "class") el.className = v;
      else if (k === "style") el.style.cssText = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      el.append(c.nodeType ? c : document.createTextNode(c));
    }
    return el;
  }

  // Cria um elemento a partir de um texto SVG
  function icon(markup) {
    const t = document.createElement("template");
    t.innerHTML = markup.trim();
    return t.content.firstChild;
  }

  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  function hashNum(str) {
    let n = 0;
    for (let i = 0; i < str.length; i++) n = (n * 31 + str.charCodeAt(i)) >>> 0;
    return n;
  }

  const ICON = {
    play: (s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>`,
    plus: (s = 14) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
    check: (s = 14) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    close: (s = 14) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    heart: (s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M12 20.5s-8-4.9-9.6-10C1.3 7 3.4 4.2 6.5 4.2c2 0 3.7 1.1 5.5 3.1 1.8-2 3.5-3.1 5.5-3.1 3.1 0 5.2 2.8 4.1 6.3-1.6 5.1-9.6 10-9.6 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
    eye: (s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
    grid: (s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  };

  /* ---------- Imagens: só carregam quando se aproximam do ecrã (poupa dados) ---------- */

  function loadImage(url, onOk) {
    const i = new Image();
    i.onload = onOk;
    i.onerror = () => console.warn("[FIP] A capa não carregou (verifique o caminho do ficheiro):", url);
    i.src = url;
  }

  const lazyObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((items) => {
        items.forEach((item) => {
          if (!item.isIntersecting) return;
          lazyObserver.unobserve(item.target);
          const job = item.target.__lazy;
          if (job) { item.target.__lazy = null; loadImage(job.url, job.onOk); }
        });
      }, { rootMargin: "300px" })
    : null;

  function lazyImage(el, url, onOk) {
    if (!lazyObserver) return loadImage(url, onOk);
    el.__lazy = { url, onOk };
    lazyObserver.observe(el);
  }

  const thumbUrl = (v) => v.thumb || (CFG.pullZoneHost && v.id ? `https://${CFG.pullZoneHost}/${v.id}/thumbnail.jpg` : "");
  // URL de "embed": funciona com a reprodução direta desligada e respeita os Domínios permitidos
  const playerUrl = (v) => `https://iframe.mediadelivery.net/embed/${CFG.libraryId}/${v.id}?autoplay=true&preload=true`;

  // "16 min", "1h 20 min", "45 s", "12:30" ou "1:05:00"  ->  segundos (0 se não souber)
  function parseDuration(text) {
    if (!text) return 0;
    const s = String(text).trim().toLowerCase();
    const clock = s.match(/^(\d+):(\d{2})(?::(\d{2}))?$/);
    if (clock) {
      return clock[3]
        ? Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3])
        : Number(clock[1]) * 60 + Number(clock[2]);
    }
    const unitSeconds = { h: 3600, m: 60, s: 1 };
    const re = /(\d+(?:[.,]\d+)?)\s*(horas?|hrs?|h|minutos?|mins?|m|segundos?|segs?|s)(?![a-z])/g;
    let total = 0;
    let match;
    while ((match = re.exec(s))) {
      total += Number(match[1].replace(",", ".")) * unitSeconds[match[2][0]];
    }
    return total;
  }

  /* ---------- Avisos rápidos ---------- */

  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  /* ---------- Dados ---------- */

  const entries = []; // todas as aulas visíveis, na ordem original do data.js
  let originalOrder = 0;
  CATEGORIES.forEach((cat) =>
    cat.videos.forEach((v) => {
      const _order = originalOrder++;
      if (!v.soon && !v.id) return; // aula sem ID: fica escondida até colar o ID em data.js
      entries.push({ ...v, category: cat.name, views: Number(v.views) || 0, _order, _slug: slug(v.title) });
    })
  );
  const playlist = entries.filter((v) => !v.soon && v.id); // aulas reais (têm vídeo)
  const findVideo = (id) => playlist.find((v) => v.id === id);
  const findBySlug = (s) => playlist.find((v) => v._slug === s);

  /* ---------- Armazenamento no navegador ---------- */

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* sem armazenamento: continua só em memória */ }
  }

  const asIdList = (value) => (Array.isArray(value) ? value.filter((id) => typeof id === "string" && findVideo(id)) : []);
  const num = (value) => (Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : 0);

  function cleanProgress(raw) {
    const out = {};
    if (!raw || typeof raw !== "object") return out;
    Object.keys(raw).forEach((id) => {
      const r = raw[id];
      if (!findVideo(id) || !r || typeof r !== "object") return;
      const rec = { qualified: !!r.qualified, dismissed: !!r.dismissed, watchedMs: num(r.watchedMs), updatedAt: num(r.updatedAt) };
      if (num(r.position) && num(r.duration)) { rec.position = num(r.position); rec.duration = num(r.duration); }
      out[id] = rec;
    });
    return out;
  }

  let myList = asIdList(load(KEY_LIST, []));
  let watched = asIdList(load(KEY_WATCHED, []));
  let progress = cleanProgress(load(KEY_PROGRESS, {}));

  const saveProgress = () => save(KEY_PROGRESS, progress);

  /* ---------- Estado da interface ---------- */

  const state = {
    tab: "all",              // Todas | Minha lista | Já assistidas
    cat: "all",              // filtro por categoria
    sort: "order",           // views | order | az
    sortTouched: false,      // o visitante escolheu a ordenação
    libraryExpanded: false,  // utilizador novo clicou em "Ver todas"
    query: "",               // pesquisa na Biblioteca
  };

  /* ---------- Utilizador novo vs. recorrente ---------- */

  // Aulas qualificadas e ativas em "Continuar assistindo" (mais recentes primeiro)
  function activeContinue() {
    return Object.keys(progress)
      .filter((id) => progress[id].qualified && !progress[id].dismissed)
      .sort((a, b) => progress[b].updatedAt - progress[a].updatedAt)
      .map((id) => ({ video: findVideo(id), rec: progress[id] }));
  }

  // Novo = sem aulas assistidas e sem nada ativo em "Continuar assistindo"
  function isNewUser() {
    return watched.length === 0 && activeContinue().length === 0;
  }

  function progressRatio(video, rec) {
    if (rec.position && rec.duration) return Math.min(rec.position / rec.duration, 0.99);
    const total = parseDuration(video.duration);
    return total > 0 ? Math.min(rec.watchedMs / 1000 / total, 0.99) : 0;
  }

  function dismissContinue(id) {
    const rec = progress[id];
    if (!rec) return;
    rec.dismissed = true;      // some de "Continuar assistindo"
    rec.watchedMs = 0;         // e recomeça do zero se voltar a ver
    delete rec.position;
    delete rec.duration;
    saveProgress();
    refreshProgressUI();
  }

  /* ---------- Rastreio da visualização (aulas gratuitas) ---------- */

  const PLAYER_HOST = /(^|\.)mediadelivery\.net$/;
  let session = null; // aula aberta no modal neste momento

  function startSession(video) {
    endSession();
    const rec = progress[video.id];
    // Retoma de onde parou (se o player aceitar o comando)
    const resumeAt =
      rec && rec.qualified && !rec.dismissed && rec.position > 10 && rec.duration && rec.position / rec.duration < 0.92
        ? rec.position
        : 0;
    session = {
      id: video.id,
      ms: 0,              // tempo visto nesta abertura do modal
      qualified: false,   // já passou dos 15 s?
      done: false,        // já chegou aos 80%?
      dirty: false,
      seconds: 0,         // posição atual (se o player informar)
      duration: 0,        // duração real (se o player informar)
      resumeAt,
      resumed: false,
      last: performance.now(),
      lastSave: performance.now(),
      iframe: null,
      timer: setInterval(tick, 1000),
    };
  }

  function endSession() {
    if (!session) return;
    clearInterval(session.timer);
    flushProgress();
    session = null; // fechou antes dos 15 s: nada ficou gravado
  }

  function flushProgress() {
    if (session && session.dirty) {
      saveProgress();
      session.dirty = false;
      session.lastSave = performance.now();
    }
  }

  // Corre a cada segundo enquanto o modal de uma aula gratuita está aberto
  function tick() {
    if (!session) return;
    const now = performance.now();
    const delta = Math.min(now - session.last, 2000);
    session.last = now;
    if (session.done || $("#modal").hidden || document.hidden) return; // só conta com modal aberto e aba visível

    session.ms += delta;

    if (!session.qualified) {
      if (session.ms >= MIN_CONTINUE_MS) qualify();
      return;
    }

    const rec = progress[session.id];
    if (!rec) return;
    rec.watchedMs += delta;
    rec.updatedAt = Date.now();
    session.dirty = true;

    // Conclusão pelo tempo acumulado face à duração
    const total = session.duration || parseDuration((findVideo(session.id) || {}).duration);
    if (total > 0 && rec.watchedMs / 1000 / total >= FINISH_RATIO) {
      completeVideo(session.id);
      return;
    }
    if (now - session.lastSave >= SAVE_EVERY_MS) flushProgress();
  }

  // Passou dos 15 s com o modal aberto e a aba visível: entra em "Continuar assistindo"
  function qualify() {
    const rec = progress[session.id] || { qualified: true, dismissed: false, watchedMs: 0, updatedAt: 0 };
    rec.qualified = true;
    rec.dismissed = false;
    rec.watchedMs += session.ms;
    rec.updatedAt = Date.now();
    if (session.seconds && session.duration) { rec.position = session.seconds; rec.duration = session.duration; }
    progress[session.id] = rec;
    session.qualified = true;
    session.dirty = true;
    flushProgress();
  }

  // 80% ou mais: aula assistida, sai de "Continuar assistindo"
  function completeVideo(id) {
    if (session && session.id === id) session.done = true;
    watched = [id, ...watched.filter((x) => x !== id)];
    save(KEY_WATCHED, watched);
    if (progress[id]) {
      delete progress[id];
      saveProgress();
    }
    if (session) session.dirty = false;
    refreshProgressUI();
  }

  // Marcar / desmarcar como assistida à mão (botão da janela do vídeo)
  function toggleWatched(id) {
    if (watched.includes(id)) {
      watched = watched.filter((x) => x !== id);
      save(KEY_WATCHED, watched);
      refreshProgressUI();
    } else {
      completeVideo(id);
      toast("Aula marcada como assistida");
    }
  }

  // Mensagens do player do Bunny (protocolo Player.js)
  function postToPlayer(payload) {
    if (!session || !session.iframe || !session.iframe.contentWindow) return;
    session.iframe.contentWindow.postMessage(JSON.stringify({ context: "player.js", version: "0.0.12", ...payload }), "*");
  }

  function subscribeToPlayer() {
    ["timeupdate", "ended"].forEach((eventName) => postToPlayer({ method: "addEventListener", value: eventName, listener: eventName }));
  }

  window.addEventListener("message", (e) => {
    if (!session || !session.iframe || e.source !== session.iframe.contentWindow) return;
    try { if (!PLAYER_HOST.test(new URL(e.origin).hostname)) return; } catch (x) { return; }

    let msg = e.data;
    if (typeof msg === "string") {
      try { msg = JSON.parse(msg); } catch (x) { return; }
    }
    if (!msg || msg.context !== "player.js" || session.done) return;

    if (msg.event === "ready") {
      subscribeToPlayer();
      if (session.resumeAt && !session.resumed) {
        session.resumed = true;
        postToPlayer({ method: "setCurrentTime", value: session.resumeAt });
      }
      return;
    }
    if (msg.event === "ended") return completeVideo(session.id);

    if (msg.event === "timeupdate" && msg.value) {
      const seconds = Number(msg.value.seconds);
      const duration = Number(msg.value.duration);
      if (!Number.isFinite(seconds) || !Number.isFinite(duration) || duration <= 0) return;
      session.seconds = seconds;
      session.duration = duration;
      const rec = progress[session.id];
      if (rec) { rec.position = seconds; rec.duration = duration; session.dirty = true; }
      if (seconds / duration >= FINISH_RATIO) completeVideo(session.id);
    }
  });

  /* ---------- Minha lista ---------- */

  function toggleList(id) {
    myList = myList.includes(id) ? myList.filter((x) => x !== id) : [id, ...myList];
    save(KEY_LIST, myList);
    syncUI();
    if (state.tab === "list") renderCatalog();
  }

  // Actualiza corações, olhos, barras de progresso e botões sem refazer tudo
  function syncUI() {
    $$("[data-heart]").forEach((b) => {
      const on = myList.includes(b.dataset.heart);
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "Remover da minha lista" : "Adicionar à minha lista");
    });
    $$("[data-eye]").forEach((e) => e.classList.toggle("is-on", watched.includes(e.dataset.eye)));
    $$("[data-done]").forEach((e) => e.classList.toggle("is-on", watched.includes(e.dataset.done)));
    $$("[data-prog]").forEach((el) => {
      const id = el.dataset.prog;
      const rec = progress[id];
      const video = findVideo(id);
      const ratio = rec && rec.qualified && !rec.dismissed && video ? progressRatio(video, rec) : 0;
      el.hidden = !(ratio > 0);
      if (ratio > 0) el.firstElementChild.style.width = Math.round(ratio * 100) + "%";
    });
    $$("[data-list-btn]").forEach((b) => {
      const on = myList.includes(b.dataset.listBtn);
      b.innerHTML = `${on ? ICON.check() : ICON.plus()} <span>${on ? "Na minha lista" : "Minha lista"}</span>`;
    });
    $$("[data-done-btn]").forEach((b) => {
      const on = !!b.dataset.id && watched.includes(b.dataset.id);
      b.setAttribute("aria-pressed", String(on));
      b.innerHTML = `${ICON.check(15)} <span>${on ? "Assistida" : "Marcar como assistida"}</span>`;
    });
    renderSummary();
  }

  // "3 de 14 aulas concluídas" + barra
  function renderSummary() {
    const total = playlist.length;
    const done = watched.length;
    $("#summary").hidden = total === 0;
    $("#summary-text").textContent = `${done} de ${total} ${total === 1 ? "aula concluída" : "aulas concluídas"}`;
    $("#summary-fill").style.width = total ? Math.round((done / total) * 100) + "%" : "0%";
  }

  // Tudo o que depende do progresso: "Continuar assistindo", ordem das secções, biblioteca
  function refreshProgressUI() {
    renderContinue();
    applyLayout();
    if (!state.sortTouched) {
      state.sort = isNewUser() ? "views" : "order";
      renderSort();
    }
    renderLibrary();
    if (state.tab === "watched") renderCatalog();
    syncUI();
  }

  /* ---------- Cards ---------- */

  function buildPoster(v, premium) {
    const img = thumbUrl(v);
    const n = hashNum(v.title + v.category);
    const hue = (352 + (n % 20)) % 360; // sempre família vermelha
    const poster = h("div", {
      class: "card__poster card__poster--generated",
      style: `--c1:hsl(${hue} 75% 14%);--c2:hsl(${(hue + 6) % 360} 80% 32%)`,
    });
    poster.append(h("span", { class: "card__fip" }, "FIP"), h("span", { class: "card__poster-title" }, v.title));
    if (img) {
      lazyImage(poster, img, () => {
        poster.classList.remove("card__poster--generated");
        poster.style.backgroundImage = `url("${img}")`;
        $$(".card__fip, .card__poster-title", poster).forEach((el) => el.remove());
      });
    }
    if (v.soon) poster.append(h("span", { class: "badge" }, "Em breve"));
    if (!v.soon && !premium) {
      poster.append(
        h("span", { class: "card__done" + (watched.includes(v.id) ? " is-on" : ""), "data-done": v.id, title: "Assistida" }, icon(ICON.check(13))),
        h("div", { class: "card__progress", "data-prog": v.id, hidden: true }, h("i"))
      );
    }
    const play = h("div", { class: "card__play" });
    play.innerHTML = `<span>${ICON.play(22)}</span>`;
    poster.append(play);
    return poster;
  }

  // opts: { premium, onDismiss }
  function buildCard(v, opts = {}) {
    const soon = !!v.soon;
    const poster = buildPoster(v, opts.premium);

    const open = soon
      ? h("div", { class: "card__open" }, poster)
      : h("button", { class: "card__open", type: "button", "aria-label": `Assistir: ${v.title}`, onclick: () => (opts.premium ? openPremium(v) : openVideo(v.id)) }, poster);

    const metaText = soon ? "Em breve" : [v.level, v.duration].filter(Boolean).join(" · ") || v.category;
    const meta = h("div", { class: "card__meta" }, h("span", {}, metaText));

    if (!soon && !opts.premium) {
      const heart = h("button", { class: "icon-btn", type: "button", "data-heart": v.id, "aria-pressed": String(myList.includes(v.id)), "aria-label": myList.includes(v.id) ? "Remover da minha lista" : "Adicionar à minha lista", onclick: () => toggleList(v.id) });
      heart.innerHTML = ICON.heart();
      const eye = h("span", { class: "eye" + (watched.includes(v.id) ? " is-on" : ""), "data-eye": v.id, title: "Já assistida" });
      eye.innerHTML = ICON.eye();
      meta.append(h("span", { class: "card__icons" }, heart, eye));
    }

    const card = h("article", { class: "card" + (soon ? " card--soon" : "") + (opts.onDismiss ? " card--continue" : "") }, open, h("div", { class: "card__title" }, v.title), meta);

    if (opts.onDismiss) {
      const dismiss = h("button", { class: "card__dismiss", type: "button", title: "Remover de Continuar assistindo", "aria-label": `Remover “${v.title}” de Continuar assistindo`, onclick: opts.onDismiss });
      dismiss.innerHTML = ICON.close();
      card.append(dismiss);
    }
    return card;
  }

  /* ---------- Grelha de cards ---------- */

  function buildGrid(container, cards) {
    container.innerHTML = "";
    container.append(h("div", { class: "row__track" }, cards));
  }

  // Quantas colunas cabem numa linha da grelha (= cards numa única linha)
  function gridColumns(container) {
    const probe = h(
      "div",
      { class: "row__track", style: "position:absolute;left:0;right:0;top:0;visibility:hidden;pointer-events:none;overflow:hidden" },
      h("div", { class: "card" })
    );
    container.append(probe);
    const style = getComputedStyle(probe);
    let count = 0;
    const cols = style.gridTemplateColumns;
    if (cols && cols !== "none") count = cols.trim().split(/\s+/).filter((t) => /^[\d.]+px$/.test(t)).length;
    if (!count) { // sem grelha calculada: estima pela largura
      const cardWidth = probe.firstElementChild.getBoundingClientRect().width;
      const gap = parseFloat(style.columnGap) || 16;
      if (cardWidth > 0 && probe.clientWidth > 0) count = Math.floor((probe.clientWidth + gap) / (cardWidth + gap));
    }
    probe.remove();
    return count > 0 ? count : Infinity; // sem medidas: não corta nada
  }

  /* ---------- Destaque do topo (carrossel) ---------- */

  let heroList = [];
  let heroBgs = [];
  let heroIndex = 0;
  let heroTimer = null;

  function loadHeroImage(i) {
    const slot = heroBgs[(i + heroBgs.length) % heroBgs.length];
    if (!slot || slot.loaded || !slot.url) return;
    slot.loaded = true;
    loadImage(slot.url, () => {
      slot.el.classList.remove("hero__bg--generated");
      slot.el.style.backgroundImage = `url("${slot.url}")`;
    });
  }

  function renderHero() {
    const hero = $("#hero");
    hero.innerHTML = "";
    hero.style.setProperty("--hero-interval", HERO_INTERVAL + "ms");
    heroList = playlist.filter((v) => v.banner || v.hero);
    if (!heroList.length) heroList = playlist.slice(0, 3);
    heroBgs = [];
    if (!heroList.length) { hero.hidden = true; return; }

    heroList.forEach((v, i) => {
      const bg = h("div", { class: "hero__bg hero__bg--generated" });
      heroBgs.push({ el: bg, url: v.banner || thumbUrl(v), loaded: false });

      const watch = h("button", { class: "btn btn--red", type: "button", onclick: () => openVideo(v.id) });
      watch.innerHTML = `${ICON.play(14)} <span>Assistir</span>`;
      const add = h("button", { class: "btn btn--red", type: "button", "data-list-btn": v.id, onclick: () => toggleList(v.id) });

      hero.append(
        h(
          "div",
          { class: "hero__slide" + (i === 0 ? " is-active" : ""), role: "group", "aria-roledescription": "slide", "aria-label": `${i + 1} de ${heroList.length}` },
          bg,
          h(
            "div",
            { class: "hero__content" },
            h("div", { class: "hero__label" }, `Aula gratuita · ${i + 1} de ${heroList.length}`),
            h("div", { class: "hero__meta" }, [v.level, v.duration].filter(Boolean).join(" · ") || "Aula", h("span", {}, v.category)),
            h("h1", {}, v.title),
            h("p", {}, v.description || ""),
            h("div", { class: "hero__actions" }, watch, add)
          )
        )
      );
    });

    // Só carrega já a primeira imagem e a seguinte; as outras quando chegar a vez
    loadHeroImage(0);
    loadHeroImage(1);

    if (heroList.length > 1) {
      const dots = h("div", { class: "hero__dots" });
      heroList.forEach((v, i) =>
        dots.append(h("button", { class: "hero__dot", type: "button", "aria-label": `Ir para a aula ${i + 1}`, "aria-current": String(i === 0), onclick: () => { goHero(i); startHero(); } }))
      );
      hero.append(dots);
      hero.addEventListener("mouseenter", stopHero);
      hero.addEventListener("mouseleave", startHero);
      hero.addEventListener("focusin", stopHero);
      hero.addEventListener("focusout", startHero);

      // Deslizar o dedo para mudar de aula
      let touchX = null;
      hero.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
      hero.addEventListener("touchend", (e) => {
        if (touchX == null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 50) { goHero(heroIndex + (dx < 0 ? 1 : -1)); startHero(); }
      }, { passive: true });

      startHero();
    }
  }

  function goHero(i) {
    heroIndex = (i + heroList.length) % heroList.length;
    loadHeroImage(heroIndex);
    loadHeroImage(heroIndex + 1);
    $$(".hero__slide").forEach((s, n) => s.classList.toggle("is-active", n === heroIndex));
    $$(".hero__dot").forEach((d, n) => d.setAttribute("aria-current", String(n === heroIndex)));
  }
  function startHero() {
    stopHero();
    $("#hero").classList.remove("is-paused");
    if (reduceMotion || heroList.length < 2) return;
    heroTimer = setInterval(() => { if (!document.hidden && $("#modal").hidden) goHero(heroIndex + 1); }, HERO_INTERVAL);
  }
  function stopHero() {
    clearInterval(heroTimer);
    heroTimer = null;
    $("#hero").classList.add("is-paused");
  }

  /* ---------- Continuar assistindo ---------- */

  function renderContinue() {
    const section = $("#continue");
    if (!section) return;
    const items = activeContinue();
    section.hidden = items.length === 0;
    const row = $("#continue-row");
    if (!items.length) { row.innerHTML = ""; return; }
    buildGrid(row, items.map(({ video }) => buildCard(video, { onDismiss: () => dismissContinue(video.id) })));
  }

  /* ---------- Ordem das secções ---------- */

  // Utilizador novo:   destaque → Biblioteca → Aulas → Premium
  // Utilizador com histórico: destaque → Continuar assistindo → Aulas → Biblioteca → Premium
  function applyLayout() {
    const main = $("main");
    const parts = isNewUser()
      ? ["#hero", "#library", "#catalog", "#continue", "#premium"]
      : ["#hero", "#continue", "#catalog", "#library", "#premium"];
    parts.forEach((sel) => { const el = $(sel); if (el) main.appendChild(el); });
  }

  /* ---------- Separadores e filtros (secção "Aulas") ---------- */

  const TABS = [
    { key: "all", label: "Todas", icon: ICON.grid(18) },
    { key: "list", label: "Minha lista", icon: ICON.heart(18) },
    { key: "watched", label: "Já assistidas", icon: ICON.eye(18) },
  ];

  function renderTabs() {
    const tabs = $("#tabs");
    tabs.innerHTML = "";
    TABS.forEach((t) => {
      const b = h("button", { class: "tab", type: "button", role: "tab", "aria-selected": String(state.tab === t.key), onclick: () => { state.tab = t.key; renderTabs(); renderCatalog(); } });
      b.innerHTML = `${t.icon}<span>${t.label}</span>`;
      tabs.append(b);
    });
  }

  function renderPills() {
    const box = $("#pills");
    box.innerHTML = "";
    const items = [{ key: "all", label: "Todas" }].concat(
      CATEGORIES.filter((c) => c.videos.some((v) => v.id)).map((c) => ({ key: c.name, label: c.name }))
    );
    items.forEach((p) =>
      box.append(h("button", { class: "pill", type: "button", "aria-pressed": String(state.cat === p.key), onclick: () => { state.cat = p.key; renderPills(); renderCatalog(); } }, p.label))
    );
  }

  const EMPTY_MSG = {
    all: "Nenhuma aula nesta categoria.",
    list: "A sua lista está vazia. Toque no coração de uma aula para a guardar aqui.",
    watched: "Ainda não concluiu nenhuma aula. Uma aula conta como assistida quando chega aos 80%.",
  };

  function renderCatalog() {
    let list = entries;
    if (state.tab === "list") list = playlist.filter((v) => myList.includes(v.id));
    if (state.tab === "watched") list = watched.map(findVideo).filter(Boolean);
    if (state.cat !== "all") list = list.filter((v) => v.category === state.cat);

    const row = $("#catalog-row");
    const empty = $("#catalog-empty");
    empty.hidden = list.length > 0;
    empty.textContent = EMPTY_MSG[state.tab];
    row.hidden = list.length === 0;
    if (list.length) buildGrid(row, list.map((v) => buildCard(v)));
  }

  /* ---------- Biblioteca (pesquisa + ordenação) ---------- */

  const SORTS = [
    { key: "views", label: "Mais vistas" },
    { key: "order", label: "Ordem do curso" },
    { key: "az", label: "A–Z" },
  ];

  function renderSort() {
    const box = $("#sort");
    box.innerHTML = "";
    SORTS.forEach((s) =>
      box.append(
        h("button", {
          class: "sort-btn",
          type: "button",
          "aria-pressed": String(state.sort === s.key),
          onclick: () => { state.sort = s.key; state.sortTouched = true; state.libraryExpanded = true; renderSort(); renderLibrary(); },
        }, s.label)
      )
    );
  }

  function sortList(list, mode) {
    const copy = [...list];
    if (mode === "views") copy.sort((a, b) => b.views - a.views || a._order - b._order); // empate: ordem original
    else if (mode === "az") copy.sort((a, b) => a.title.localeCompare(b.title, "pt"));
    else copy.sort((a, b) => a._order - b._order);
    return copy;
  }

  function renderLibrary() {
    const row = $("#library-row");
    const more = $("#library-more");
    const q = norm(state.query.trim());

    const matches = playlist.filter((v) => !q || norm(`${v.title} ${v.description || ""} ${v.category}`).includes(q));
    let list = sortList(matches, state.sort);
    const total = list.length;

    // Utilizador novo: uma única linha com as mais vistas
    let truncated = false;
    if (isNewUser() && !q && !state.libraryExpanded && total) {
      row.hidden = false; // precisa de estar visível para medir
      const fits = gridColumns(row);
      if (fits < total) { list = list.slice(0, fits); truncated = true; }
    }

    $("#library-empty").hidden = list.length > 0;
    row.hidden = list.length === 0;
    more.hidden = !truncated;
    if (truncated) $("#library-more-btn").textContent = `Ver todas as aulas (${total})`;

    if (list.length) buildGrid(row, list.map((v) => buildCard(v)));
    else row.innerHTML = "";
  }

  function focusSearch() {
    closeMenu();
    const lib = $("#library");
    if (lib) lib.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => $("#search").focus({ preventScroll: true }), 350);
  }

  /* ---------- Navegação ---------- */

  function renderNav() {
    const nav = $("#nav");
    const go = (id) => (e) => {
      e.preventDefault();
      closeMenu();
      const t = document.getElementById(id);
      if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    nav.append(
      h("a", { href: "#", onclick: (e) => { e.preventDefault(); closeMenu(); window.scrollTo({ top: 0, behavior: "smooth" }); } }, "Início"),
      h("a", { href: "#catalog", onclick: go("catalog") }, "Aulas"),
      h("a", { href: "#library", onclick: go("library") }, "Biblioteca"),
      h("a", { href: "#catalog", onclick: (e) => { state.tab = "list"; renderTabs(); renderCatalog(); go("catalog")(e); } }, "Minha lista")
    );
    if (PREMIUM) nav.append(h("a", { href: "#premium", onclick: go("premium") }, "Premium"));

    const toggle = $("#menu-toggle");
    toggle.addEventListener("click", () => {
      const open = $("#topbar").classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    $("#topsearch").addEventListener("click", focusSearch);
  }
  function closeMenu() {
    $("#topbar").classList.remove("menu-open");
    $("#menu-toggle").setAttribute("aria-expanded", "false");
  }

  /* ---------- Rodapé ---------- */

  function renderFooter() {
    const footer = $("#footer");
    const cols = FOOTER.filter((c) => c.links && c.links.length).map((c) =>
      h("div", {}, h("h3", {}, c.title), h("ul", {}, c.links.map((l) => h("li", {}, h("a", { href: l.href || "#" }, l.label)))))
    );
    footer.append(
      h("div", { class: "footer__cols" }, cols),
      h(
        "div",
        { class: "footer__note" },
        h("p", {}, h("strong", {}, SITE_NAME), ` · © ${new Date().getFullYear()}`),
        h("p", {}, "Conteúdo educativo. Operar nos mercados envolve risco de perda.")
      )
    );
  }

  /* ---------- Player (modal) ---------- */

  const modal = $("#modal");
  let currentIndex = -1;
  let lastFocus = null;

  // Ligação direta a uma aula:  site/#aula=pool-de-liquidez
  function hashVideo() {
    const m = location.hash.match(/^#aula=([a-z0-9-]+)$/i);
    return m ? findBySlug(m[1].toLowerCase()) : null;
  }
  function setHash(v) {
    try { history.replaceState(null, "", v ? `#aula=${v._slug}` : location.pathname + location.search); } catch (e) { /* ignora */ }
  }
  const shareUrl = (v) => `${location.origin}${location.pathname}#aula=${v._slug}`;

  function openVideo(id) {
    const i = playlist.findIndex((v) => v.id === id);
    if (i < 0) return;
    lastFocus = document.activeElement;
    showVideo(i);
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    $(".modal__close", modal).focus();
  }

  function showVideo(i) {
    currentIndex = i;
    const v = playlist[i];
    const player = $("#player");
    player.innerHTML = ""; // o iframe só é criado ao clicar

    startSession(v); // começa a contar o tempo desta aula
    const iframe = h("iframe", { src: playerUrl(v), title: v.title, allow: "accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;", allowfullscreen: true });
    iframe.addEventListener("load", subscribeToPlayer);
    session.iframe = iframe;
    player.append(iframe);

    $("#modal-cat").textContent = v.category;
    $("#modal-title").textContent = v.title;
    $("#modal-meta").textContent = [v.level, v.duration].filter(Boolean).join(" · ");
    $("#modal-desc").textContent = v.description || "";
    $("#modal-actions").hidden = false;
    $("#m-list").dataset.listBtn = v.id;
    $("#m-done").dataset.id = v.id;
    $("#prev").hidden = false;
    $("#next").hidden = false;
    $("#prev").disabled = i === 0;
    $("#next").disabled = i === playlist.length - 1;
    renderUpNext(i);
    syncUI();

    setHash(v);
    document.title = `${v.title} — ${SITE_NAME}`;
  }

  // As próximas aulas, à mão dentro da janela do vídeo
  function renderUpNext(i) {
    const next = playlist.slice(i + 1, i + 4);
    $("#upnext").hidden = next.length === 0;
    const list = $("#upnext-list");
    list.innerHTML = "";
    next.forEach((v, k) => {
      const thumb = h("span", { class: "upnext__thumb" });
      const img = thumbUrl(v);
      if (img) loadImage(img, () => { thumb.style.backgroundImage = `url("${img}")`; });
      list.append(
        h("button", { class: "upnext__item", type: "button", onclick: () => showVideo(i + 1 + k) },
          thumb,
          h("span", { class: "upnext__text" }, h("strong", {}, v.title), h("small", {}, [v.duration, v.category].filter(Boolean).join(" · "))))
      );
    });
  }

  function closeVideo() {
    endSession();
    modal.hidden = true;
    $("#player").innerHTML = ""; // pára a reprodução
    document.body.classList.remove("no-scroll");
    setHash(null);
    document.title = `${SITE_NAME} — Aulas Gratuitas`;
    refreshProgressUI();
    if (lastFocus && document.contains(lastFocus) && lastFocus.focus) lastFocus.focus();
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* tenta o método antigo */ }
    try {
      const ta = h("textarea", { style: "position:fixed;opacity:0", "aria-hidden": "true" });
      ta.value = text;
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  async function shareCurrent() {
    const v = playlist[currentIndex];
    if (!v) return;
    const url = shareUrl(v);
    if (navigator.share) {
      try { await navigator.share({ title: `${v.title} — ${SITE_NAME}`, text: `Aula gratuita: ${v.title}`, url }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    toast((await copyText(url)) ? "Link da aula copiado" : "Não foi possível copiar o link");
  }

  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeVideo(); });
  $("#prev").addEventListener("click", () => currentIndex > 0 && showVideo(currentIndex - 1));
  $("#next").addEventListener("click", () => currentIndex < playlist.length - 1 && showVideo(currentIndex + 1));
  $("#m-list").addEventListener("click", () => { const v = playlist[currentIndex]; if (v) toggleList(v.id); });
  $("#m-done").addEventListener("click", () => { const v = playlist[currentIndex]; if (v) toggleWatched(v.id); });
  $("#m-share").addEventListener("click", shareCurrent);

  /* ---------- Premium (área de membros) ---------- */

  const gate = $("#gate");
  let memberCode = "";
  try { memberCode = localStorage.getItem(KEY_CODE) || ""; } catch (e) { /* ignora */ }

  async function api(path, body) {
    const res = await fetch(CFG.premiumApi.replace(/\/$/, "") + "/api/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    let data = null;
    try { data = await res.json(); } catch (e) { /* sem corpo */ }
    return { status: res.status, data };
  }

  function forgetCode() {
    memberCode = "";
    try { localStorage.removeItem(KEY_CODE); } catch (e) { /* ignora */ }
  }

  function renderPremium() {
    $("#premium").hidden = !PREMIUM;
    if (!PREMIUM) return;
    if (memberCode) loadPremium(); else showLocked();
  }

  function showLocked() {
    $("#premium-locked").hidden = false;
    $("#premium-content").hidden = true;
    $("#premium-content").innerHTML = "";
    $("#premium-actions").innerHTML = "";
  }

  async function loadPremium() {
    try {
      const r = await api("catalog", { code: memberCode });
      if (r.status === 200 && r.data && r.data.categories) return showPremium(r.data.categories);
      if (r.status === 401) { forgetCode(); return showLocked(); }
      premiumError();
    } catch (e) { premiumError(); }
  }

  function premiumError() {
    const box = $("#premium-content");
    $("#premium-locked").hidden = true;
    box.hidden = false;
    box.innerHTML = "";
    box.append(
      h("p", { class: "empty" }, "Não foi possível carregar a área premium agora."),
      h("div", { style: "text-align:center" }, h("button", { class: "btn", type: "button", onclick: loadPremium }, "Tentar de novo"))
    );
  }

  function showPremium(categories) {
    const box = $("#premium-content");
    $("#premium-locked").hidden = true;
    box.hidden = false;
    box.innerHTML = "";

    let total = 0;
    categories.forEach((cat) => {
      const vids = (cat.videos || []).map((v) => ({ ...v, category: cat.name }));
      if (!vids.length) return;
      total += vids.length;
      const viewport = h("div", { class: "row__viewport" });
      box.append(
        h("div", { class: "row" },
          h("div", { class: "row__head" }, h("h3", {}, cat.name), h("span", { class: "row__count" }, vids.length === 1 ? "1 aula" : `${vids.length} aulas`)),
          viewport)
      );
      buildGrid(viewport, vids.map((v) => buildCard(v, { premium: true })));
    });
    if (!total) box.append(h("p", { class: "empty" }, "Novas aulas premium em breve."));

    $("#premium-actions").innerHTML = "";
    $("#premium-actions").append(
      h("button", { class: "btn", type: "button", onclick: () => { forgetCode(); showLocked(); } }, "Sair")
    );
  }

  function openGate(message) {
    gate.hidden = false;
    document.body.classList.add("no-scroll");
    $("#gate-error").textContent = message || "";
    $("#gate-code").value = "";
    $("#gate-code").focus();
  }
  function closeGate() {
    gate.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  // Aulas premium não entram em "Continuar assistindo" nem em "Já assistidas"
  async function openPremium(v) {
    endSession();
    lastFocus = document.activeElement;
    const player = $("#player");
    player.innerHTML = "";
    player.append(h("p", { class: "player-msg" }, "A carregar…"));
    $("#modal-cat").textContent = v.category || "Premium";
    $("#modal-title").textContent = v.title;
    $("#modal-meta").textContent = [v.level, v.duration].filter(Boolean).join(" · ");
    $("#modal-desc").textContent = v.description || "";
    $("#modal-actions").hidden = true;
    $("#upnext").hidden = true;
    $("#prev").hidden = true;
    $("#next").hidden = true;
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    $(".modal__close", modal).focus();

    const fail = (msg) => { if (!modal.hidden) { player.innerHTML = ""; player.append(h("p", { class: "player-msg" }, msg)); } };

    try {
      const r = await api("token", { code: memberCode, videoId: v.id });
      if (modal.hidden) return; // fechou enquanto carregava
      if (r.status === 200 && r.data && r.data.url) {
        player.innerHTML = "";
        player.append(h("iframe", { src: r.data.url, title: v.title, allow: "accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;", allowfullscreen: true }));
      } else if (r.status === 401) {
        closeVideo();
        forgetCode();
        showLocked();
        openGate("O seu acesso expirou ou foi removido. Escreva um código válido.");
      } else {
        fail("Não foi possível carregar o vídeo agora. Tente de novo.");
      }
    } catch (e) {
      fail("Sem ligação ao servidor. Verifique a internet e tente de novo.");
    }
  }

  $("#open-gate").addEventListener("click", () => openGate());
  gate.addEventListener("click", (e) => { if (e.target.closest("[data-gate-close]")) closeGate(); });
  $("#gate-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = $("#gate-code").value.trim();
    if (!code) return;
    const btn = $("#gate-submit");
    const err = $("#gate-error");
    btn.disabled = true;
    btn.textContent = "A verificar…";
    err.textContent = "";
    try {
      const r = await api("catalog", { code });
      if (r.status === 200 && r.data && r.data.categories) {
        memberCode = code;
        try { localStorage.setItem(KEY_CODE, code); } catch (x) { /* ignora */ }
        closeGate();
        showPremium(r.data.categories);
        $("#premium").scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (r.status === 401) {
        err.textContent = "Código inválido. Confira e tente de novo.";
      } else {
        err.textContent = "Não foi possível validar agora. Tente de novo.";
      }
    } catch (x) {
      err.textContent = "Sem ligação ao servidor. Tente de novo.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Entrar";
    }
  });

  /* ---------- Teclado e acessibilidade ---------- */

  const FOCUSABLE = 'a[href], button, input, select, textarea, iframe, [tabindex]:not([tabindex="-1"])';

  // Mantém o Tab dentro da janela aberta
  function trapTab(e, root) {
    const items = $$(FOCUSABLE, root).filter((el) => !el.disabled && !el.closest("[hidden]"));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const inside = root.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus(); }
  }

  const isTyping = (el) => !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);

  document.addEventListener("keydown", (e) => {
    const modalOpen = !modal.hidden;
    const gateOpen = !gate.hidden;
    if (e.key === "Escape") {
      if (modalOpen) closeVideo();
      else if (gateOpen) closeGate();
    } else if (e.key === "Tab") {
      if (modalOpen) trapTab(e, $(".modal__panel", modal));
      else if (gateOpen) trapTab(e, $(".modal__panel", gate));
    } else if (e.key === "/" && !modalOpen && !gateOpen && !isTyping(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      focusSearch();
    } else if (modalOpen && !isTyping(e.target) && session) {
      if (e.key === "ArrowRight" && currentIndex < playlist.length - 1) showVideo(currentIndex + 1);
      if (e.key === "ArrowLeft" && currentIndex > 0) showVideo(currentIndex - 1);
    }
  });

  /* ---------- Eventos gerais ---------- */

  const topbar = $("#topbar");
  window.addEventListener("scroll", () => topbar.classList.toggle("is-solid", window.scrollY > 40), { passive: true });

  let searchTimer;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.query = e.target.value; renderLibrary(); }, 150);
  });
  $("#library-more-btn").addEventListener("click", () => { state.libraryExpanded = true; renderLibrary(); });

  // Ao mudar o tamanho da janela, a linha única da Biblioteca é recalculada
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (isNewUser() && !state.libraryExpanded && !state.query.trim()) renderLibrary();
    }, 150);
  });

  // Aba escondida não conta tempo; grava o progresso ao sair
  document.addEventListener("visibilitychange", () => {
    if (!session) return;
    session.last = performance.now();
    if (document.hidden) flushProgress();
  });
  window.addEventListener("pagehide", flushProgress);

  // Link partilhado (#aula=...) colado com o site já aberto
  window.addEventListener("hashchange", () => {
    const v = hashVideo();
    if (v && modal.hidden) openVideo(v.id);
  });

  if (CFG.blockContextMenu) document.addEventListener("contextmenu", (e) => e.preventDefault());

  /* ---------- Arranque ---------- */
  state.sort = isNewUser() ? "views" : "order";
  renderNav();
  renderHero();
  renderTabs();
  renderPills();
  renderCatalog();
  renderSort();
  renderContinue();
  applyLayout();
  renderLibrary(); // depois do layout, para medir a largura real
  renderFooter();
  renderPremium();
  syncUI();

  const linked = hashVideo(); // abriu um link partilhado de uma aula
  if (linked) openVideo(linked.id);
})();
