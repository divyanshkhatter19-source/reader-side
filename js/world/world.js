// One renderer, one canvas: the particle hero, the liquid welcome and
// the 3D library are all driven by the page's scroll position.
import * as THREE from 'three';
import { createHero } from './hero.js';
import { createLiquid } from './liquid.js';
import { createLibrary } from './library.js';
import { motion, enableMotion } from '../ui/motion.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function detectTier() {
  const q = new URLSearchParams(location.search).get('q');
  if (q === 'low' || q === 'mid' || q === 'high') return q;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(screen.width, screen.height) < 600;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  if (coarse || small) return cores >= 6 && mem >= 4 ? 'mid' : 'low';
  return cores >= 4 ? 'high' : 'mid';
}

export async function createWorld({ books, genres, match, onOpen, onHud }) {
  const canvas = document.getElementById('gl');
  const tier = detectTier();
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: tier === 'high', alpha: true, stencil: false,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  let dprCap = { high: 2, mid: 2, low: 1.5 }[tier];
  let pr = Math.min(devicePixelRatio || 1, dprCap);

  // overlay (hero + welcome) in screen pixels
  const overlay = new THREE.Scene();
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, -1000, 1000);
  ortho.position.z = 10;
  const hero = createHero({ scene: overlay, tier });
  const liquid = createLiquid({ scene: overlay });
  const library = createLibrary({ books, genres, tier, renderer, onOpen });

  // ── layout / scroll metrics ───────────────────────────────
  const el = {
    hero: document.getElementById('hero'),
    welcome: document.getElementById('welcome'),
    track: document.getElementById('aisle-track'),
  };
  let m = {};
  const docTop = (e) => e.getBoundingClientRect().top + scrollY;
  function measure() {
    m = {
      vh: innerHeight,
      welTop: docTop(el.welcome), welH: el.welcome.offsetHeight,
      trackTop: docTop(el.track), trackH: el.track.offsetHeight,
    };
  }
  function setTrack(nKeys) {
    el.track.style.height = `calc(var(--vh, 1vh) * ${(100 + Math.max(1, nKeys - 1) * 55).toFixed(0)})`;
    measure();
  }

  let W = 0, H = 0;
  function resize() {
    W = innerWidth; H = innerHeight;
    pr = Math.min(devicePixelRatio || 1, dprCap);
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    ortho.left = -W / 2; ortho.right = W / 2; ortho.top = H / 2; ortho.bottom = -H / 2;
    ortho.updateProjectionMatrix();
    hero.resize(W, H, pr);
    liquid.resize(W, H, pr);
    library.resize(W, H);
    measure();
  }

  // ── pointer ────────────────────────────────────────────────
  const pointer = { x: -9999, y: -9999, ox: -9999, oy: -9999, nx: 0, ny: 0, active: false, tap: 0, mouse: false };
  const setP = (e) => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    pointer.ox = e.clientX - W / 2; pointer.oy = H / 2 - e.clientY;
    if (e.pointerType === 'mouse') { pointer.mouse = true; pointer.nx = (e.clientX / W) * 2 - 1; pointer.ny = (e.clientY / H) * 2 - 1; }
  };
  // phones: tilting the phone looks around the aisle, the way moving the mouse does on a laptop
  let tiltBase = null;
  function phoneTilt() {
    if (!motion.on || pointer.mouse) return;
    if (!tiltBase) tiltBase = { b: motion.beta, g: motion.gamma };
    tiltBase.b += (motion.beta - tiltBase.b) * 0.006; // slowly re-centres on how the phone is held
    tiltBase.g += (motion.gamma - tiltBase.g) * 0.006;
    pointer.nx += (clamp((motion.gamma - tiltBase.g) / 18, -1, 1) - pointer.nx) * 0.08;
    pointer.ny += (clamp((motion.beta - tiltBase.b) / 18, -1, 1) - pointer.ny) * 0.08;
  }
  addEventListener('pointermove', (e) => { setP(e); pointer.active = e.pointerType === 'mouse' || e.buttons > 0 || e.pressure > 0; }, { passive: true });
  addEventListener('pointerdown', (e) => { setP(e); pointer.active = true; pointer.tap = 1; }, { passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointer.active = false; }, { passive: true });
  addEventListener('pointercancel', () => { pointer.active = false; }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.active = false; });

  canvas.addEventListener('pointerdown', (e) => library.pointerDown(e));
  canvas.addEventListener('pointermove', (e) => library.pointerMove(e));
  canvas.addEventListener('pointerup', (e) => library.pointerUp(e));
  canvas.addEventListener('pointercancel', () => library.pointerCancel());
  canvas.addEventListener('pointerleave', () => library.pointerLeave());
  canvas.addEventListener('click', () => { if (library.consumeTap()) enableMotion(); }); // iOS asks inside a tap

  // ── loop ───────────────────────────────────────────────────
  let paused = false, running = false, last = performance.now(), time = 0;
  let lastScroll = scrollY, vel = 0;
  let frames = 0, slow = 0, lastHud = '';
  const clock = { adapt: 0 };

  function frame(now) {
    running = false;
    if (paused || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;

    const s = scrollY, vh = m.vh;
    vel += ((s - lastScroll) / Math.max(dt, 1e-3) / vh - vel) * 0.15; lastScroll = s;

    const heroP = clamp(s / (vh * 0.95));
    const welIn = sstep(vh * 0.45, vh * 1.15, s);
    const welEnd = m.welTop + m.welH;
    const melt = sstep(welEnd - vh * 1.25, welEnd - vh * 0.35, s);
    const reveal = sstep(welEnd - vh * 1.1, m.trackTop - vh * 0.15, s);
    const travel = clamp((s - m.trackTop) / Math.max(1, m.trackH - vh));
    const pastEnd = s > m.trackTop + m.trackH + vh * 0.1;

    const drawLib = reveal > 0.002 && !pastEnd;
    const drawOverlay = heroP < 1 || (welIn > 0 && melt < 1);
    if (!drawLib && !drawOverlay && !clock.drew) { schedule(); return; } // nothing on screen: idle cheaply
    clock.drew = drawLib || drawOverlay;
    renderer.autoClear = false;
    renderer.clear();
    if (drawLib) {
      phoneTilt();
      renderer.toneMappingExposure = 1.15;
      const hud = library.update(dt, time, travel, reveal, pointer, pr);
      renderer.render(library.scene, library.camera);
      const key = hud.book ? `${hud.book.genre}|${hud.index}|${hud.total}|${hud.end}` : `-|0|${hud.total}`;
      if (key !== lastHud) { lastHud = key; onHud({ genre: hud.book && hud.book.genre, index: hud.index, total: hud.total, end: hud.end }); }
    }
    renderer.toneMappingExposure = 1;
    hero.update(dt, time, heroP, pointer);
    liquid.update(dt, time, welIn, melt, vel, pointer, W, H);
    pointer.tap = 0;
    if (drawOverlay) {
      renderer.clearDepth();
      renderer.render(overlay, ortho);
    }

    // adaptive quality: if we're dropping frames, lower the resolution
    frames++;
    if (dt > 1 / 40) slow++;
    if (frames === 120) {
      if (slow > 50 && dprCap > 1) { dprCap = Math.max(1, dprCap - 0.35); resize(); }
      frames = 0; slow = 0;
    }
    schedule();
  }
  function schedule() { if (!running) { running = true; requestAnimationFrame(frame); } }

  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); schedule(); } });
  addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(() => measure()).observe(document.body);

  resize();
  setTrack(library.setFilter(match, false));
  schedule();

  return {
    setFilter(fn) {
      const n = library.setFilter(fn, true);
      setTrack(n);
    },
    setPaused(p) {
      paused = p;
      if (!p) { last = performance.now(); schedule(); }
    },
  };
}
