import { BOOKS, GENRES } from './books.js';
import { CONFIG, igDmUrl, igProfileUrl } from './config.js';
import { fontsReady, coverURL, loadCover, spineTone } from './covers.js';
import { initCard, openCard } from './ui/card.js';
import { buildGrid, filterGrid } from './ui/grid.js';
import { initRant, initSuggest, dmWith, talkMessage } from './ui/contact.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

// ── filter state ─────────────────────────────────────────────
const state = { status: 'all', genre: null };
const match = (b) => (state.status === 'all' || b.status === state.status) && (!state.genre || b.genre === state.genre);
let world = null;
let mode = '2d';

// ── stable viewport unit (Instagram's browser resizes a lot) ─
let lastW = 0;
function setVh() {
  if (innerWidth === lastW && root.style.getPropertyValue('--vh')) return;
  lastW = innerWidth;
  root.style.setProperty('--vh', `${innerHeight / 100}px`);
}

function canWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    return !!(gl && gl.getParameter);
  } catch { return false; }
}

// ── toolbar ──────────────────────────────────────────────────
function counts() {
  const c = { all: BOOKS.length, read: 0, reading: 0, 'to-read': 0 };
  BOOKS.forEach((b) => (c[b.status] = (c[b.status] || 0) + 1));
  return c;
}

function renderToolbar() {
  $$('.tb-chip[data-status]').forEach((b) => {
    const on = b.dataset.status === state.status && (b.dataset.status !== 'all' || !state.genre);
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on);
  });
  const gb = $('#tb-genres');
  const g = GENRES.find((x) => x.id === state.genre);
  gb.classList.toggle('active', !!g);
  gb.querySelector('.tb-label').textContent = g ? g.name.split(/ [&,]/)[0] : 'Genres';
  $$('.genre-opt').forEach((o) => o.classList.toggle('active', (o.dataset.genre || null) === state.genre));
}

function applyFilter({ jump = true } = {}) {
  renderToolbar();
  const shown = filterGrid(match);
  $$('.empty-shelf').forEach((e) => (e.hidden = shown > 0));
  const label = [
    state.genre ? GENRES.find((g) => g.id === state.genre).name : 'Every genre',
    state.status === 'all' ? 'all books' : { read: 'read', reading: 'currently reading', 'to-read': 'to read' }[state.status],
  ].join(' · ');
  $$('.filter-label').forEach((e) => (e.textContent = `${label} · ${shown} book${shown === 1 ? '' : 's'}`));
  if (world) world.setFilter(match);
  if (jump && !root.classList.contains('overlay-open')) jumpToLibrary();
}

function jumpToLibrary() {
  const target = mode === '3d' ? $('#aisle-track') : $('#library');
  const top = target.getBoundingClientRect().top + scrollY - (mode === '3d' ? 0 : 60);
  if (Math.abs(top - scrollY) < 4) return;
  const far = Math.abs(top - scrollY) > innerHeight * 6;
  scrollTo({ top, behavior: far ? 'auto' : 'smooth' });
}

function initToolbar() {
  const c = counts();
  $$('.tb-chip[data-status]').forEach((b) => {
    const n = b.querySelector('.n'); if (n) n.textContent = c[b.dataset.status];
    b.addEventListener('click', () => {
      const s = b.dataset.status;
      if (s === 'all') {
        state.status = 'all'; state.genre = null;
        applyFilter({ jump: mode !== '3d' });
        if (mode === '3d') openOverlay();
        return;
      }
      state.status = state.status === s ? 'all' : s;
      applyFilter();
    });
  });

  // genre sheet
  const sheet = $('#genre-sheet');
  const list = $('.genre-list', sheet);
  const allOpt = document.createElement('button');
  allOpt.className = 'genre-opt'; allOpt.type = 'button';
  allOpt.innerHTML = `<span class="go-name">All genres</span><span class="go-n">${BOOKS.length}</span>`;
  list.appendChild(allOpt);
  GENRES.forEach((g) => {
    const n = BOOKS.filter((b) => b.genre === g.id).length;
    const o = document.createElement('button');
    o.type = 'button';
    o.className = 'genre-opt' + (g.favourite ? ' fav' : '');
    o.dataset.genre = g.id;
    o.innerHTML = `<span class="go-swatch" data-genre="${g.id}"></span><span class="go-name">${g.name}${g.favourite ? '<em>★ my favourite genre</em>' : ''}</span><span class="go-n">${n}</span>`;
    list.appendChild(o);
  });
  $$('.genre-opt', list).forEach((o) => o.addEventListener('click', () => {
    state.genre = o.dataset.genre || null;
    closeSheet();
    applyFilter();
  }));
  $('#tb-genres').addEventListener('click', () => (sheet.hidden ? openSheet() : closeSheet()));
  $$('[data-close-sheet]', sheet).forEach((e) => e.addEventListener('click', closeSheet));

  $$('[data-goto]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    closeOverlay(); closeSheet();
    $(a.dataset.goto).scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  // show the toolbar once the hero starts dissolving
  const tb = $('#toolbar');
  const onScroll = () => tb.classList.toggle('shown', scrollY > innerHeight * 0.35 || mode === '2d' && scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

function openSheet() {
  const s = $('#genre-sheet'); s.hidden = false;
  requestAnimationFrame(() => s.classList.add('open'));
  $('#tb-genres').setAttribute('aria-expanded', 'true');
}
function closeSheet() {
  const s = $('#genre-sheet'); if (s.hidden) return;
  s.classList.remove('open');
  $('#tb-genres').setAttribute('aria-expanded', 'false');
  setTimeout(() => (s.hidden = true), 320);
}

// ── global view overlay (3D mode) ────────────────────────────
function openOverlay() {
  const o = $('#shelf-overlay'); o.hidden = false;
  root.classList.add('overlay-open');
  requestAnimationFrame(() => o.classList.add('open'));
  if (world) setTimeout(() => world.setPaused(true), 450);
}
function closeOverlay() {
  const o = $('#shelf-overlay'); if (o.hidden) return;
  o.classList.remove('open');
  root.classList.remove('overlay-open');
  if (world) world.setPaused(false);
  setTimeout(() => (o.hidden = true), 420);
}

// ── favourite spotlight ──────────────────────────────────────
function initFavourite() {
  const fav = BOOKS.find((b) => b.favourite);
  const sec = $('#favourite');
  if (!fav) { sec.hidden = true; return; }
  coverURL(fav).then((u) => ($('.fav-book .b-front img', sec).src = u));
  loadCover(fav).then((im) => { if (im) $('.fav-book .b3d', sec).style.setProperty('--spine', spineTone(fav, im).bg); });
  $('.fav-title', sec).textContent = fav.title;
  $('.fav-author', sec).textContent = fav.author ? `by ${fav.author}` : '';
  const favGenre = GENRES.find((x) => x.favourite);
  $('.fav-genre', sec).textContent = favGenre ? favGenre.name : '';
  // the favourite book may sit outside the favourite genre — word the line to fit
  const line = $('.fav-genre-line', sec);
  if (line && favGenre && favGenre.id !== fav.genre) {
    line.firstChild.textContent = 'My favourite genre, though? ';
    line.lastChild.textContent = '.';
  }
  const note = $('.fav-note', sec);
  note.textContent = fav.note || 'Divyansh’s note on his favourite book is coming soon. (He’s choosing his words carefully.)';
  note.classList.toggle('placeholder', !fav.note);
  $('.fav-talk', sec).addEventListener('click', () => dmWith(talkMessage(fav)));
  $('.fav-open', sec).addEventListener('click', () => openCard(fav));
  $('.fav-book', sec).addEventListener('click', () => openCard(fav));
}

// ── hero / welcome DOM bits (both modes) ─────────────────────
function initStoryDom() {
  const kicker = $$('.hero-fade');
  const welcomeSub = $('.welcome-sub'), welcomeHint = $('.welcome-hint');
  const h1 = $('.hero-title'), h2 = $('.welcome-title');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const turb = $('#liquid-turb'), disp = $('#liquid-disp');
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight, s = scrollY;
    const p = Math.min(1, s / (vh * 0.6));
    kicker.forEach((k) => { k.style.opacity = 1 - p; k.style.transform = `translateY(${-p * 30}px)`; });
    if (mode === '3d') {
      const w = $('#welcome');
      const r = w.getBoundingClientRect();
      const a = Math.min(1, Math.max(0, (vh * 0.35 - r.top) / (vh * 0.4)));
      const out = Math.min(1, Math.max(0, (vh * 0.9 - r.bottom) / (vh * 0.5)));
      welcomeSub.style.opacity = a * (1 - out);
      const ah = Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.35))); // the hint shows with the title
      if (welcomeHint) welcomeHint.style.opacity = ah * (1 - out);
    } else if (!reduced) {
      // 2D fallback: letters drift apart, the welcome text ripples via an SVG filter.
      h1.style.letterSpacing = `${p * 0.18}em`;
      h1.style.filter = `blur(${p * 6}px)`;
      h1.style.opacity = 1 - p * 0.9;
      const r = h2.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - vh / 2) / vh;
      if (disp) disp.setAttribute('scale', (3 + d * 24).toFixed(1));
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
  if (mode === '2d' && !reduced && turb) {
    let t = 0;
    const loop = () => { t += 0.004; turb.setAttribute('baseFrequency', `${0.012 + Math.sin(t) * 0.004} ${0.03 + Math.cos(t * 1.3) * 0.01}`); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}

// ── scroll-in reveals ────────────────────────────────────────
function initReveals() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((e) => e.classList.add('in')); return;
  }
  const io = new IntersectionObserver((en) => en.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
  }), { threshold: 0.15 });
  els.forEach((e) => io.observe(e));
}

function initLinks() {
  $$('[data-ig-dm]').forEach((a) => (a.href = igDmUrl()));
  $$('[data-ig-profile]').forEach((a) => { a.href = igProfileUrl(); a.textContent = a.textContent.replace('{handle}', '@' + CONFIG.instagram); });
  $$('[data-ig-handle]').forEach((e) => (e.textContent = '@' + CONFIG.instagram));
  $$('[data-count]').forEach((e) => (e.textContent = BOOKS.length));
}

// ── 2D fallback / 3D boot ────────────────────────────────────
function useFallback(reason) {
  if (reason) console.info('[library] 2D mode:', reason);
  mode = '2d';
  root.classList.remove('mode-3d', 'loading');
  root.classList.add('mode-2d');
  $('#library-grid-home').appendChild($('#shelf-grid-wrap'));
}

async function boot() {
  setVh();
  addEventListener('resize', setVh);
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const want3d = !params.has('2d') && !reduced && canWebGL() && !!window.gsap;
  mode = want3d ? '3d' : '2d';
  root.classList.add(want3d ? 'mode-3d' : 'mode-2d');
  if (!want3d) useFallback(reduced ? 'reduced motion' : !window.gsap ? 'gsap unavailable' : 'no WebGL');

  initLinks();
  initCard();
  initToolbar();
  initRant();
  initSuggest();
  await fontsReady();
  buildGrid($('#shelf-grid'), (b) => openCard(b));
  applyFilter({ jump: false });
  initFavourite();
  initStoryDom();
  initReveals();

  $('#shelf-overlay .overlay-close').addEventListener('click', closeOverlay);
  $$('[data-open-overlay]').forEach((b) => b.addEventListener('click', openOverlay));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSheet(); closeOverlay(); } });

  if (mode === '3d') {
    try {
      const mod = await Promise.race([
        import('./world/world.js'),
        new Promise((_, rej) => setTimeout(() => rej(new Error('3D load timeout')), 15000)),
      ]);
      world = await mod.createWorld({
        books: BOOKS,
        genres: GENRES,
        match,
        onOpen: (b) => openCard(b),
        onHud: updateHud,
      });
      root.classList.remove('loading');
    } catch (err) {
      console.warn(err);
      useFallback('3D failed to start');
    }
  } else root.classList.remove('loading');
}

function updateHud({ genre, index, total, fav }) {
  const g = GENRES.find((x) => x.id === genre);
  const hud = $('#hud');
  if (!hud) return;
  $('.hud-genre', hud).textContent = g ? g.name : '';
  hud.classList.toggle('fav', !!(g && g.favourite));
  $('.hud-count', hud).textContent = total ? `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}` : '00 / 00';
  hud.classList.toggle('empty', !total);
}

boot();
