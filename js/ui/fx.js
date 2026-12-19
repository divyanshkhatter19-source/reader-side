// Interaction polish.
// Mouse: a soft cursor that reacts to what it's over, buttons that lean toward
// it as it comes close, a light that follows it across buttons, books that
// tilt toward it.  Touch: every control answers the press (see style.css).

const MAGNETIC = '.btn, .tb-chip, .icon-btn, .prompt';
const LIT = '.btn, .tb-chip, .prompt, .genre-opt';
const TILT = '.gbook, .fav-book, .notice';
const BOOKISH = '.gbook, .fav-book';
const CLICKABLE = 'a, button, label, select, summary, [role=button], .genre-opt, .gbook, .fav-book';
const TYPING = 'input, textarea, [contenteditable=""], [contenteditable=true]';

const root = document.documentElement;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export function initFx() {
  // iOS only shows :active press states once something listens for touches
  document.addEventListener('touchstart', () => {}, { passive: true });
  initSheetDrag();

  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine.matches) return;

  initLight();
  initTilt(reduced);
  if (reduced) return;
  initMagnetic();
  initCursor();
}

// ── phone sheets: pull them down to close ────────────────────
function initSheetDrag() {
  document.querySelectorAll('.sheet').forEach((sheet) => {
    const panel = sheet.querySelector('.sheet-panel');
    const backdrop = sheet.querySelector('.sheet-backdrop');
    if (!panel || !backdrop) return;
    let y0 = 0, t0 = 0, dy = 0, live = false;
    panel.addEventListener('touchstart', (e) => {
      if (innerWidth >= 760 || e.touches.length !== 1 || panel.scrollTop > 0) { live = false; return; }
      live = true; dy = 0; y0 = e.touches[0].clientY; t0 = performance.now();
    }, { passive: true });
    panel.addEventListener('touchmove', (e) => {
      if (!live) return;
      dy = e.touches[0].clientY - y0;
      if (dy <= 0) { panel.style.transform = ''; return; } // scrolling up inside: leave it to the list
      e.preventDefault();
      panel.style.transition = 'none';
      panel.style.transform = `translateY(${dy}px)`;
      backdrop.style.opacity = String(Math.max(0, 1 - dy / 400));
    }, { passive: false });
    const end = () => {
      if (!live) return;
      live = false;
      const fast = dy / Math.max(1, performance.now() - t0) > 0.6;
      panel.style.transition = ''; backdrop.style.opacity = '';
      panel.style.transform = '';
      if (dy > 110 || (dy > 36 && fast)) backdrop.click(); // slides the rest of the way down
    };
    panel.addEventListener('touchend', end);
    panel.addEventListener('touchcancel', end);
  });
}

// ── light that follows the mouse across a button ─────────────
function initLight() {
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest && e.target.closest(LIT);
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

// ── books (and the notice) tilt toward the mouse ─────────────
function initTilt(reduced) {
  let cur = null;
  const reset = (el) => { el.style.setProperty('--tx', 0); el.style.setProperty('--ty', 0); };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest && e.target.closest(TILT);
    if (cur && cur !== el) { reset(cur); cur = null; }
    if (!el || reduced) return;
    cur = el;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--tx', clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1).toFixed(3));
    el.style.setProperty('--ty', clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1).toFixed(3));
  }, { passive: true });
  document.addEventListener('mouseleave', () => { if (cur) { reset(cur); cur = null; } });
}

// ── buttons lean toward the cursor as it comes close ─────────
function initMagnetic() {
  const els = new Map(); // el -> { x, y, tx, ty }
  let mx = -1e4, my = -1e4, raf = 0;
  const refresh = () => document.querySelectorAll(MAGNETIC).forEach((el) => { if (!els.has(el)) els.set(el, { x: 0, y: 0, tx: 0, ty: 0 }); });
  refresh();
  new MutationObserver(refresh).observe(document.body, { childList: true, subtree: true });

  function tick() {
    raf = 0;
    let moving = false;
    els.forEach((s, el) => {
      if (!el.isConnected) { els.delete(el); return; }
      const r = el.getBoundingClientRect();
      if (!r.width || r.bottom < -50 || r.top > innerHeight + 50) { s.tx = 0; s.ty = 0; }
      else {
        const cx = r.left + r.width / 2 - s.x, cy = r.top + r.height / 2 - s.y; // its resting centre
        const dx = mx - cx, dy = my - cy;
        // the field reaches a little past the edges, strongest inside
        const reach = Math.max(r.width, r.height) / 2 + 48;
        const d = Math.hypot(dx / (r.width / 2 + 48), dy / (r.height / 2 + 48));
        const f = d < 1 ? (1 - d) * (1 - d) * (3 - 2 * (1 - d)) : 0; // smooth fall-off
        const pull = Math.min(0.4, 22 / reach);
        s.tx = dx * pull * f; s.ty = dy * pull * f;
      }
      s.x += (s.tx - s.x) * 0.2; s.y += (s.ty - s.y) * 0.2;
      if (Math.abs(s.tx - s.x) > 0.05 || Math.abs(s.ty - s.y) > 0.05) moving = true;
      else { s.x = s.tx; s.y = s.ty; }
      el.style.translate = s.x || s.y ? `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px` : '';
    });
    if (moving) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; kick(); }, { passive: true });
  addEventListener('scroll', kick, { passive: true });
  document.addEventListener('mouseleave', () => { mx = my = -1e4; kick(); });
}

// ── the cursor ───────────────────────────────────────────────
function initCursor() {
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cur-dot'; ring.className = 'cur-ring';
  ring.innerHTML = '<span class="cur-label"></span>';
  dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
  document.body.append(ring, dot);
  const label = ring.firstChild;

  let x = -100, y = -100, rx = -100, ry = -100, raf = 0, on = false, mode = '';
  const setMode = (m, text = '') => {
    if (m === mode && label.textContent === text) return;
    ring.classList.remove(`is-${mode}`); dot.classList.remove(`is-${mode}`);
    mode = m;
    if (m) { ring.classList.add(`is-${m}`); dot.classList.add(`is-${m}`); }
    label.textContent = text;
  };
  const show = (v) => {
    if (v === on) return;
    on = v;
    root.classList.toggle('has-cursor', v);
    ring.classList.toggle('on', v); dot.classList.toggle('on', v);
  };

  function loop() {
    raf = 0;
    rx += (x - rx) * 0.22; ry += (y - ry) * 0.22;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    if (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  function read(t) {
    if (!t || !t.closest) return setMode('');
    if (t.closest(TYPING)) return setMode('text');
    if (t.id === 'gl') {
      const h = t.dataset.hover;
      return setMode(h === 'drag' ? 'book' : h ? 'book' : '', h === 'drag' ? 'Spin' : h ? 'Open' : '');
    }
    const c = t.closest(CLICKABLE);
    if (!c || c.disabled) return setMode('');
    if (c.matches(BOOKISH)) return setMode('book', 'Open');
    return setMode('link');
  }

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') { show(false); return; }
    if (!on) { rx = e.clientX; ry = e.clientY; }
    x = e.clientX; y = e.clientY;
    show(true);
    read(e.target);
    kick();
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') { show(false); return; }
    ring.classList.add('down'); dot.classList.add('down');
  }, { passive: true });
  // a click often opens or closes something under a still cursor: look again as it settles
  const reread = () => { if (on) read(document.elementFromPoint(x, y)); };
  const settle = () => [0, 160, 450, 800].forEach((t) => setTimeout(reread, t));
  addEventListener('pointerup', (e) => {
    ring.classList.remove('down'); dot.classList.remove('down');
    if (e.pointerType === 'mouse') settle();
  }, { passive: true });
  addEventListener('keyup', settle);
  // the 3D canvas changes what's under the cursor without the mouse moving
  const gl = document.getElementById('gl');
  if (gl) new MutationObserver(() => { if (on && document.elementFromPoint(x, y) === gl) read(gl); })
    .observe(gl, { attributes: true, attributeFilter: ['data-hover'] });
  document.addEventListener('mouseleave', () => show(false));
  addEventListener('blur', () => show(false));
}
