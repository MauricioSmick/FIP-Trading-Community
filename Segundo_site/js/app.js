/* ==========================================================
   FIP TRADING COMMUNITY — lógica da página
   Para adicionar aulas, edite js/data.js (não este ficheiro).
   ========================================================== */
(function () {
  "use strict";

  const CFG = window.FIP_CONFIG;
  const CATEGORIES = window.FIP_CATEGORIES;
  const FOOTER = window.FIP_FOOTER || [];
  const KEY_LIST = "fip:list";
  const KEY_WATCHED = "fip:watched";
  const KEY_PROGRESS = "fip:progress";
  const HERO_INTERVAL = 8000;
  const MIN_CONTINUE_MS = 15000; // 15s visíveis no player para contar como iniciado
  const FINISH_RATIO = 0.8; // 80% de progresso dá o vídeo como finalizado
  const PREMIUM = !!(CFG.premiumApi && CFG.premiumApi.trim());
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Utilidades ---------- */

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

  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function hashNum(str) {
    let n = 0;
    for (let i = 0; i < str.length; i++) n = (n * 31 + str.charCodeAt(i)) >>> 0;
    return n;
  }

  // Converte strings como "16 min", "1h 10m" ou números em segundos
  function parseDurationSec(v) {
    if (!v) return 0;
    if (typeof v === "number" && Number.isFinite(v) && v > 0) return v;
    const s = String(v).toLowerCase().trim();
    let total = 0;
    const hMatch = s.match(/(\d+)\s*h/);
    const mMatch = s.match(/(\d+)\s*m(?:in)?/);
    const sMatch = s.match(/(\d+)\s*s/);
    if (hMatch) total += parseInt(hMatch[1], 10) * 3600;
    if (mMatch) total += parseInt(mMatch[1], 10) * 60;
    if (sMatch) total += parseInt(sMatch[1], 10);
    if (total > 0) return total;
    const plainNum = parseFloat(s);
    return Number.isFinite(plainNum) && plainNum > 0 ? plainNum * 60 : 0;
  }

  const ICON = {
    play: (s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>`,
    plus: (s = 14) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
    check: (s = 14) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    heart: (s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M12 20.5s-8-4.9-9.6-10C1.3 7 3.4 4.2 6.5 4.2c2 0 3.7 1.1 5.5 3.1 1.8-2 3.5-3.1 5.5-3.1 3.1 0 5.2 2.8 4.1 6.3-1.6 5.1-9.6 10-9.6 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
    eye: (s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
    grid: (s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
    close: (s = 14) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  };

  function loadImage(url, onOk) {
    const i = new Image();
    i.onload = onOk;
    i.onerror = () => console.warn("[FIP] A capa não carregou:", url);
    i.src = url;
  }

  const thumbUrl = (v) => v.thumb || (CFG.pullZoneHost && v.id ? `https://${CFG.pullZoneHost}/${v.id}/thumbnail.jpg` : "");
  const playerUrl = (v) => `https://iframe.mediadelivery.net/embed/${CFG.libraryId}/${v.id}?autoplay=true&preload=true`;
  const viewCount = (v) => (typeof v.views === "number" && !Number.isNaN(v.views) ? v.views : 0);

  /* ---------- Dados ---------- */

  const entries = [];
  CATEGORIES.forEach((cat) =>
    cat.videos.forEach((v, idx) => {
      if (!v.soon && !v.id) return;
      entries.push({ ...v, category: cat.name, _order: idx, _durationSec: parseDurationSec(v.duration) });
    })
  );
  const playlist = entries.filter((v) => !v.soon && v.id);
  const findVideo = (id) => playlist.find((v) => v.id === id);

  /* ---------- Armazenamento local (lista, assistidas, progresso) ---------- */

  function loadArr(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }
  function saveArr(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      /* ignora */
    }
  }
  function loadObj(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "{}");
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch (e) {
      return {};
    }
  }
  function saveObj(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      /* ignora */
    }
  }

  let myList = loadArr(KEY_LIST).filter((id) => findVideo(id));
  let watched = loadArr(KEY_WATCHED).filter((id) => findVideo(id));
  // Estrutura por vídeo: { startedAt, msWatched, qualified, completed, dismissed, updatedAt }
  let progressMap = loadObj(KEY_PROGRESS);

  function isNewUser() {
    const hasWatched = watched.length > 0;
    const hasQualified = Object.values(progressMap).some((p) => p && p.qualified && !p.completed && !p.dismissed);
    return !hasWatched && !hasQualified;
  }

  function getContinueList() {
    return Object.entries(progressMap)
      .filter(([id, p]) => p && p.qualified && !p.completed && !p.dismissed && !watched.includes(id) && findVideo(id))
      .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
      .map(([id]) => findVideo(id))
      .filter(Boolean);
  }

  function dismissContinue(id) {
    if (!progressMap[id]) progressMap[id] = {};
    progressMap[id].dismissed = true;
    saveObj(KEY_PROGRESS, progressMap);
    renderSectionsOrder();
    renderContinue();
  }

  function toggleList(id) {
    myList = myList.includes(id) ? myList.filter((x) => x !== id) : [id, ...myList];
    saveArr(KEY_LIST, myList);
    syncUI();
    if (state.tab === "list") renderCatalog();
  }

  function markWatched(id) {
    watched = [id, ...watched.filter((x) => x !== id)];
    saveArr(KEY_WATCHED, watched);
    if (!progressMap[id]) progressMap[id] = {};
    progressMap[id].completed = true;
    progressMap[id].dismissed = true;
    saveObj(KEY_PROGRESS, progressMap);
    syncUI();
    renderSectionsOrder();
    renderContinue();
    if (state.tab === "watched") renderCatalog();
  }

  function evaluateCompletion(id, cur, video) {
    if (!video || !cur) return false;
    const durSec = video._durationSec || 0;
    const watchedSec = (cur.msWatched || 0) / 1000;
    if (durSec > 0 && watchedSec / durSec >= FINISH_RATIO) {
      markWatched(id);
      return true;
    }
    return false;
  }

  function syncUI() {
    $$("[data-heart]").forEach((b) => {
      const on = myList.includes(b.dataset.heart);
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "Remover da minha lista" : "Adicionar à minha lista");
    });
    $$("[data-eye]").forEach((e) => e.classList.toggle("is-on", watched.includes(e.dataset.eye)));
    $$("[data-list-btn]").forEach((b) => {
      const on = myList.includes(b.dataset.listBtn);
      b.innerHTML = `${on ? ICON.check() : ICON.plus()} <span>${on ? "Na minha lista" : "Minha lista"}</span>`;
    });
  }

  /* ---------- Estado ---------- */
  const state = { tab: "all", cat: "all", sort: "order", query: "" };

  /* ---------- Cards ---------- */

  function buildPoster(v) {
    const img = thumbUrl(v);
    const n = hashNum(v.title + v.category);
    const hue = (352 + (n % 20)) % 360;
    const poster = h("div", {
      class: "card__poster card__poster--generated",
      style: `--c1:hsl(${hue} 75% 14%);--c2:hsl(${(hue + 6) % 360} 80% 32%)`,
    });
    poster.append(h("span", { class: "card__fip" }, "FIP"), h("span", { class: "card__poster-title" }, v.title));
    if (img) {
      loadImage(img, () => {
        poster.classList.remove("card__poster--generated");
        poster.style.backgroundImage = `url("${img}")`;
        $$(".card__fip, .card__poster-title", poster).forEach((el) => el.remove());
      });
    }
    if (v.soon) poster.append(h("span", { class: "badge" }, "Em breve"));
    const play = h("div", { class: "card__play" });
    play.innerHTML = `<span>${ICON.play(22)}</span>`;
    poster.append(play);
    return poster;
  }

  function buildCard(v, opts = {}) {
    const soon = !!v.soon;
    const open = soon
      ? h("div", { class: "card__open" }, buildPoster(v))
      : h(
          "button",
          {
            class: "card__open",
            type: "button",
            "aria-label": `Assistir: ${v.title}`,
            onclick: () => (opts.premium ? openPremium(v) : openVideo(v.id)),
          },
          buildPoster(v)
        );

    const metaText = soon ? "Em breve" : [v.level, v.duration].filter(Boolean).join(" · ") || v.category;
    const meta = h("div", { class: "card__meta" }, h("span", {}, metaText));

    if (!soon && !opts.premium) {
      const heart = h("button", {
        class: "icon-btn",
        type: "button",
        "data-heart": v.id,
        "aria-pressed": String(myList.includes(v.id)),
        "aria-label": myList.includes(v.id) ? "Remover da minha lista" : "Adicionar à minha lista",
        onclick: () => toggleList(v.id),
      });
      heart.innerHTML = ICON.heart();
      const eye = h("span", { class: "eye" + (watched.includes(v.id) ? " is-on" : ""), "data-eye": v.id, title: "Já assistida" });
      eye.innerHTML = ICON.eye();
      const icons = [heart, eye];
      if (opts.allowDismiss) {
        const rm = h("button", {
          class: "icon-btn",
          type: "button",
          title: "Remover de Continuar assistindo",
          "aria-label": `Remover ${v.title} de Continuar assistindo`,
          onclick: () => dismissContinue(v.id),
        });
        rm.innerHTML = ICON.close(14);
        icons.push(rm);
      }
      meta.append(h("span", { class: "card__icons" }, ...icons));
    }

    return h("article", { class: "card" + (soon ? " card--soon" : "") }, open, h("div", { class: "card__title" }, v.title), meta);
  }

  /* ---------- Grelha / Fila única ---------- */

  function computeSingleRowCount(container) {
    const track = h("div", { class: "row__track row__track--single-row" });
    track.style.visibility = "hidden";
    container.innerHTML = "";
    container.append(track);

    const width = track.clientWidth || container.clientWidth || window.innerWidth;
    const sample = h("article", { class: "card" }, h("div", { class: "card__poster" }));
    track.append(sample);
    const cardW = sample.getBoundingClientRect().width || 160;
    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "16") || 16;
    track.remove();

    return Math.max(1, Math.floor((width + gap) / (cardW + gap)));
  }

  function buildGrid(container, cards, opts = {}) {
    container.innerHTML = "";
    let list = cards;
    if (opts.singleRow) {
      const limit = computeSingleRowCount(container);
      list = cards.slice(0, limit);
    }
    const track = h("div", { class: "row__track" + (opts.singleRow ? " row__track--single-row" : "") }, list);
    container.append(track);
  }

  /* ---------- Ordem das secções (novo vs. recorrente) ---------- */

  let lastNewUserState = null;

  function renderSectionsOrder() {
    const main = $("main");
    const catalog = $("#catalog");
    const library = $("#library");
    const continueSec = $("#continue");
    const premium = $("#premium");
    const newUser = isNewUser();

    if (continueSec) {
      const contList = getContinueList();
      continueSec.hidden = contList.length === 0;
    }

    if (newUser) {
      main.insertBefore(library, catalog);
      if (continueSec) main.insertBefore(continueSec, catalog);
    } else {
      if (continueSec) main.insertBefore(continueSec, catalog);
      main.insertBefore(catalog, library);
    }
    if (premium) main.append(premium);

    if (lastNewUserState !== newUser) {
      lastNewUserState = newUser;
      renderLibrary();
    }
  }

  function renderContinue() {
    const sec = $("#continue");
    const row = $("#continue-row");
    if (!sec || !row) return;
    const list = getContinueList();
    sec.hidden = list.length === 0;
    if (!list.length) {
      row.innerHTML = "";
      return;
    }
    buildGrid(row, list.map((v) => buildCard(v, { allowDismiss: true })));
  }

  /* ---------- Hero ---------- */

  let heroList = [];
  let heroIndex = 0;
  let heroTimer = null;

  function renderHero() {
    const hero = $("#hero");
    hero.innerHTML = "";
    heroList = playlist.filter((v) => v.banner || v.hero);
    if (!heroList.length) heroList = playlist.slice(0, 3);
    if (!heroList.length) {
      hero.hidden = true;
      return;
    }

    heroList.forEach((v, i) => {
      const img = v.banner || thumbUrl(v);
      const bg = h("div", { class: "hero__bg hero__bg--generated" });
      if (img) {
        loadImage(img, () => {
          bg.classList.remove("hero__bg--generated");
          bg.style.backgroundImage = `url("${img}")`;
        });
      }

      const watch = h("button", { class: "btn btn--red", type: "button", onclick: () => openVideo(v.id) });
      watch.innerHTML = `${ICON.play(14)} <span>Assistir</span>`;
      const add = h("button", { class: "btn btn--red", type: "button", "data-list-btn": v.id, onclick: () => toggleList(v.id) });

      const slide = h(
        "div",
        {
          class: "hero__slide" + (i === 0 ? " is-active" : ""),
          role: "group",
          "aria-roledescription": "slide",
          "aria-label": `${i + 1} de ${heroList.length}`,
        },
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
      );
      hero.append(slide);
    });

    if (heroList.length > 1) {
      const dots = h("div", { class: "hero__dots" });
      heroList.forEach((v, i) =>
        dots.append(
          h("button", {
            class: "hero__dot",
            type: "button",
            "aria-label": `Ir para a aula ${i + 1}`,
            "aria-current": String(i === 0),
            onclick: () => {
              goHero(i);
              restartHero();
            },
          })
        )
      );
      hero.append(dots);
      hero.addEventListener("mouseenter", stopHero);
      hero.addEventListener("mouseleave", startHero);
      hero.addEventListener("focusin", stopHero);
      hero.addEventListener("focusout", startHero);
      startHero();
    }
  }

  function goHero(i) {
    heroIndex = (i + heroList.length) % heroList.length;
    $$(".hero__slide").forEach((s, n) => s.classList.toggle("is-active", n === heroIndex));
    $$(".hero__dot").forEach((d, n) => d.setAttribute("aria-current", String(n === heroIndex)));
  }
  function startHero() {
    stopHero();
    if (reduceMotion || heroList.length < 2) return;
    heroTimer = setInterval(() => {
      if (!document.hidden && $("#modal").hidden) goHero(heroIndex + 1);
    }, HERO_INTERVAL);
  }
  function stopHero() {
    clearInterval(heroTimer);
    heroTimer = null;
  }
  function restartHero() {
    startHero();
  }

  /* ---------- Separadores + pílulas (secção "Aulas") ---------- */

  const TABS = [
    { key: "all", label: "Todas", icon: ICON.grid(18) },
    { key: "list", label: "Minha lista", icon: ICON.heart(18) },
    { key: "watched", label: "Já assistidas", icon: ICON.eye(18) },
  ];

  function renderTabs() {
    const tabs = $("#tabs");
    tabs.innerHTML = "";
    TABS.forEach((t) => {
      const b = h("button", {
        class: "tab",
        type: "button",
        role: "tab",
        "aria-selected": String(state.tab === t.key),
        onclick: () => {
          state.tab = t.key;
          renderTabs();
          renderCatalog();
        },
      });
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
      box.append(
        h(
          "button",
          {
            class: "pill",
            type: "button",
            "aria-pressed": String(state.cat === p.key),
            onclick: () => {
              state.cat = p.key;
              renderPills();
              renderCatalog();
            },
          },
          p.label
        )
      )
    );
  }

  const EMPTY_MSG = {
    all: "Nenhuma aula nesta categoria.",
    list: "A sua lista está vazia. Toque no coração de uma aula para a guardar aqui.",
    watched: "Ainda não assistiu nenhuma aula.",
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
    if (list.length) buildGrid(row, list.map(buildCard));
  }

  /* ---------- Biblioteca (pesquisa + ordenação + modo novo utilizador) ---------- */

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
        h(
          "button",
          {
            class: "sort-btn",
            type: "button",
            "aria-pressed": String(state.sort === s.key),
            onclick: () => {
              state.sort = s.key;
              renderSort();
              renderLibrary();
            },
          },
          s.label
        )
      )
    );
  }

  function renderLibrary() {
    const newUser = isNewUser();
    const q = norm(state.query.trim());
    let list = playlist.filter((v) => !q || norm(`${v.title} ${v.description || ""} ${v.category}`).includes(q));

    if ((newUser && !q && state.sort === "order") || state.sort === "views") {
      list = [...list].sort((a, b) => {
        const diff = viewCount(b) - viewCount(a);
        return diff !== 0 ? diff : a._order - b._order;
      });
    } else if (state.sort === "az") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title, "pt"));
    }

    const row = $("#library-row");
    $("#library-empty").hidden = list.length > 0;
    row.hidden = list.length === 0;
    const singleRow = newUser && !q;
    if (list.length) buildGrid(row, list.map(buildCard), { singleRow });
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
      h(
        "a",
        {
          href: "#",
          onclick: (e) => {
            e.preventDefault();
            closeMenu();
            window.scrollTo({ top: 0, behavior: "smooth" });
          },
        },
        "Início"
      ),
      h("a", { href: "#catalog", onclick: go("catalog") }, "Aulas"),
      h("a", { href: "#library", onclick: go("library") }, "Biblioteca"),
      h(
        "a",
        {
          href: "#catalog",
          onclick: (e) => {
            state.tab = "list";
            renderTabs();
            renderCatalog();
            go("catalog")(e);
          },
        },
        "Minha lista"
      )
    );

    if (PREMIUM) nav.append(h("a", { href: "#premium", onclick: go("premium") }, "Premium"));

    const toggle = $("#menu-toggle");
    toggle.addEventListener("click", () => {
      const open = $("#topbar").classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
  function closeMenu() {
    $("#topbar").classList.remove("menu-open");
    $("#menu-toggle").setAttribute("aria-expanded", "false");
  }

  /* ---------- Rodapé ---------- */

  function renderFooter() {
    const footer = $("#footer");
    const cols = FOOTER.filter((c) => c.links && c.links.length).map((c) =>
      h(
        "div",
        {},
        h("h3", {}, c.title),
        h(
          "ul",
          {},
          c.links.map((l) => h("li", {}, h("a", { href: l.href || "#" }, l.label)))
        )
      )
    );
    footer.append(
      h("div", { class: "footer__cols" }, cols),
      h(
        "div",
        { class: "footer__note" },
        h("p", {}, h("strong", {}, "FIP Trading Community"), ` · © ${new Date().getFullYear()}`),
        h("p", {}, "Conteúdo educativo. Operar nos mercados envolve risco de perda.")
      )
    );
  }

  /* ---------- Player (modal) + rastreio de tempo real visível (15s início / 80% fim) ---------- */

  const modal = $("#modal");
  let currentIndex = -1;
  let lastFocus = null;
  let activeFreeVideoId = null;
  let watchInterval = null;
  let lastTick = 0;

  function flushWatchTick() {
    if (!activeFreeVideoId || modal.hidden || document.hidden) return;
    const now = Date.now();
    const delta = lastTick ? Math.max(0, now - lastTick) : 0;
    lastTick = now;
    if (!delta) return;

    const id = activeFreeVideoId;
    const video = findVideo(id);
    const cur = progressMap[id] || { startedAt: now, msWatched: 0, qualified: false, completed: false, dismissed: false };
    cur.msWatched = (cur.msWatched || 0) + delta;
    cur.updatedAt = now;
    progressMap[id] = cur;

    if (!cur.qualified && cur.msWatched >= MIN_CONTINUE_MS && !cur.completed && !watched.includes(id)) {
      cur.qualified = true;
      cur.dismissed = false;
      saveObj(KEY_PROGRESS, progressMap);
      renderSectionsOrder();
      renderContinue();
    } else {
      saveObj(KEY_PROGRESS, progressMap);
    }

    if (!cur.completed && !watched.includes(id)) {
      evaluateCompletion(id, cur, video);
    }
  }

  function startWatchTracker(videoId) {
    stopWatchTracker();
    activeFreeVideoId = videoId;
    lastTick = Date.now();
    watchInterval = setInterval(flushWatchTick, 1000);
  }

  function stopWatchTracker() {
    flushWatchTick();
    if (watchInterval) {
      clearInterval(watchInterval);
      watchInterval = null;
    }
    activeFreeVideoId = null;
    lastTick = 0;
  }

  // Escuta eventos postMessage de progresso do embed quando disponíveis
  window.addEventListener("message", (event) => {
    if (!activeFreeVideoId || modal.hidden) return;
    const id = activeFreeVideoId;
    const video = findVideo(id);
    if (!video || watched.includes(id)) return;

    let payload = event.data;
    if (typeof payload === "string") {
      try {
        payload = JSON.parse(payload);
      } catch (e) {
        return;
      }
    }
    if (!payload || typeof payload !== "object") return;

    const currentTime =
      typeof payload.currentTime === "number"
        ? payload.currentTime
        : typeof payload.time === "number"
        ? payload.time
        : null;
    const duration =
      typeof payload.duration === "number" && payload.duration > 0 ? payload.duration : video._durationSec || 0;

    if (typeof currentTime === "number" && duration > 0 && currentTime / duration >= FINISH_RATIO) {
      markWatched(id);
    } else if (payload.event === "ended" || payload.state === "ended" || payload.completed === true) {
      markWatched(id);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      flushWatchTick();
      lastTick = 0;
    } else if (!modal.hidden && activeFreeVideoId) {
      lastTick = Date.now();
    }
  });

  function openVideo(id) {
    const i = playlist.findIndex((v) => v.id === id);
    if (i < 0) return;
    lastFocus = document.activeElement;
    showVideo(i);
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    startWatchTracker(id);
    $(".modal__close", modal).focus();
  }

  function showVideo(i) {
    stopWatchTracker();
    currentIndex = i;
    const v = playlist[i];
    const player = $("#player");
    player.innerHTML = "";
    player.append(
      h("iframe", {
        src: playerUrl(v),
        title: v.title,
        allow: "accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;",
        allowfullscreen: true,
      })
    );
    $("#modal-cat").textContent = v.category;
    $("#modal-title").textContent = v.title;
    $("#modal-desc").textContent = v.description || "";
    $("#prev").hidden = false;
    $("#next").hidden = false;
    $("#prev").disabled = i === 0;
    $("#next").disabled = i === playlist.length - 1;
    if (!modal.hidden) startWatchTracker(v.id);
  }

  function closeVideo() {
    stopWatchTracker();
    modal.hidden = true;
    $("#player").innerHTML = "";
    document.body.classList.remove("no-scroll");
    syncUI();
    renderSectionsOrder();
    renderContinue();
    if (state.tab === "watched") renderCatalog();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeVideo();
  });
  $("#prev").addEventListener("click", () => currentIndex > 0 && showVideo(currentIndex - 1));
  $("#next").addEventListener("click", () => currentIndex < playlist.length - 1 && showVideo(currentIndex + 1));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!modal.hidden) closeVideo();
    else if (!$("#gate").hidden) closeGate();
  });

  /* ---------- Premium (área de membros) ---------- */

  const gate = $("#gate");
  const KEY_CODE = "fip:code";
  let memberCode = "";
  try {
    memberCode = localStorage.getItem(KEY_CODE) || "";
  } catch (e) {
    /* ignora */
  }

  async function api(path, body) {
    const res = await fetch(CFG.premiumApi.replace(/\/$/, "") + "/api/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    let data = null;
    try {
      data = await res.json();
    } catch (e) {
      /* sem corpo */
    }
    return { status: res.status, data };
  }

  function forgetCode() {
    memberCode = "";
    try {
      localStorage.removeItem(KEY_CODE);
    } catch (e) {
      /* ignora */
    }
  }

  function renderPremium() {
    $("#premium").hidden = !PREMIUM;
    if (!PREMIUM) return;
    if (memberCode) loadPremium();
    else showLocked();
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
      if (r.status === 401) {
        forgetCode();
        return showLocked();
      }
      premiumError();
    } catch (e) {
      premiumError();
    }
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
        h(
          "div",
          { class: "row" },
          h(
            "div",
            { class: "row__head" },
            h("h3", {}, cat.name),
            h("span", { class: "row__count" }, vids.length === 1 ? "1 aula" : `${vids.length} aulas`)
          ),
          viewport
        )
      );
      buildGrid(viewport, vids.map((v) => buildCard(v, { premium: true })));
    });
    if (!total) box.append(h("p", { class: "empty" }, "Novas aulas premium em breve."));

    $("#premium-actions").innerHTML = "";
    $("#premium-actions").append(
      h(
        "button",
        {
          class: "btn",
          type: "button",
          onclick: () => {
            forgetCode();
            showLocked();
          },
        },
        "Sair"
      )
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

  async function openPremium(v) {
    stopWatchTracker();
    lastFocus = document.activeElement;
    const player = $("#player");
    player.innerHTML = "";
    player.append(h("p", { class: "player-msg" }, "A carregar…"));
    $("#modal-cat").textContent = v.category || "Premium";
    $("#modal-title").textContent = v.title;
    $("#modal-desc").textContent = v.description || "";
    $("#prev").hidden = true;
    $("#next").hidden = true;
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    $(".modal__close", modal).focus();

    const fail = (msg) => {
      if (!modal.hidden) {
        player.innerHTML = "";
        player.append(h("p", { class: "player-msg" }, msg));
      }
    };

    try {
      const r = await api("token", { code: memberCode, videoId: v.id });
      if (modal.hidden) return;
      if (r.status === 200 && r.data && r.data.url) {
        player.innerHTML = "";
        player.append(
          h("iframe", {
            src: r.data.url,
            title: v.title,
            allow: "accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;",
            allowfullscreen: true,
          })
        );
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
  gate.addEventListener("click", (e) => {
    if (e.target.closest("[data-gate-close]")) closeGate();
  });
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
        try {
          localStorage.setItem(KEY_CODE, code);
        } catch (x) {
          /* ignora */
        }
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

  /* ---------- Eventos gerais ---------- */

  const topbar = $("#topbar");
  window.addEventListener("scroll", () => topbar.classList.toggle("is-solid", window.scrollY > 40), { passive: true });

  let timer;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.query = e.target.value;
      renderLibrary();
    }, 150);
  });

  window.addEventListener(
    "resize",
    () => {
      if (isNewUser() && !state.query.trim()) renderLibrary();
    },
    { passive: true }
  );

  if (CFG.blockContextMenu) document.addEventListener("contextmenu", (e) => e.preventDefault());

  /* ---------- Arranque ---------- */
  renderNav();
  renderHero();
  renderTabs();
  renderPills();
  renderCatalog();
  renderSort();
  renderLibrary();
  renderContinue();
  renderSectionsOrder();
  renderFooter();
  renderPremium();
  syncUI();
})();
