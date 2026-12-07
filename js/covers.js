// Procedural book covers, drawn on <canvas>. Used both as WebGL
// textures and (as blob URLs) in the cards, grid and fallback.

export const GENRE_STYLE = {
  literary: { bg: ['#8a3422', '#2e0f0a'], ink: '#f3dcaa', accent: '#e3aa4e', ornament: 'sun' },
  mystery:  { bg: ['#243241', '#090e14'], ink: '#ebe4d6', accent: '#c0413a', ornament: 'keyhole' },
  romance:  { bg: ['#8f4d5e', '#3a1722'], ink: '#f8e3e0', accent: '#eba9ac', ornament: 'bloom' },
  fantasy:  { bg: ['#22503f', '#091c16'], ink: '#f0e3b8', accent: '#d8b55c', ornament: 'stars' },
  classics: { bg: ['#28476a', '#0c1726'], ink: '#ebe0c7', accent: '#caa463', ornament: 'clock' },
  poetry:   { bg: ['#5e4f78', '#1f192b'], ink: '#f1e8f4', accent: '#cbb6e4', ornament: 'moon' },
};

const FALLBACK_STYLE = GENRE_STYLE.classics;
export const styleFor = (book) => GENRE_STYLE[book.genre] || FALLBACK_STYLE;

// ── tiny colour helpers ───────────────────────────────────────
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0; const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}
const hsl = (h, s, l) => `hsl(${(h + 360) % 360} ${Math.max(0, Math.min(100, s))}% ${Math.max(0, Math.min(100, l))}%)`;
function shift(hex, dh, dl) { const [h, s, l] = hexToHsl(hex); return hsl(h + dh, s, l + dl); }

/** Per-book palette: genre colours with a small, stable variation. */
export function paletteFor(book) {
  const st = styleFor(book);
  const r = hash(book.title);
  const dh = (r - 0.5) * 22, dl = (hash(book.title + 'l') - 0.5) * 8;
  return {
    top: shift(st.bg[0], dh, dl),
    bottom: shift(st.bg[1], dh, dl * 0.5),
    ink: st.ink,
    accent: st.accent,
    ornament: st.ornament,
    mid: shift(st.bg[0], dh, dl - 10),
  };
}

// ── shared paper grain ────────────────────────────────────────
let grain;
function grainCanvas() {
  if (grain) return grain;
  grain = document.createElement('canvas');
  grain.width = grain.height = 256;
  const g = grain.getContext('2d');
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 28;
  }
  g.putImageData(img, 0, 0);
  return grain;
}

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = []; let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

// ── ornaments ────────────────────────────────────────────────
function ornament(ctx, kind, x, y, s, p) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = p.accent; ctx.fillStyle = p.accent;
  ctx.lineWidth = s * 0.022; ctx.lineCap = 'round';
  if (kind === 'sun') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, r0 = s * 0.28, r1 = s * (i % 2 ? 0.42 : 0.52);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
    }
  } else if (kind === 'keyhole') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.46, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2); ctx.globalAlpha = 0.4; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.06, -s * 0.04); ctx.lineTo(s * 0.06, -s * 0.04);
    ctx.lineTo(s * 0.1, s * 0.24); ctx.lineTo(-s * 0.1, s * 0.24); ctx.closePath(); ctx.fill();
  } else if (kind === 'bloom') {
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
      ctx.beginPath(); ctx.ellipse(0, -s * 0.22, s * 0.09, s * 0.22, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, s * 0.06, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'stars') {
    const star = (sx, sy, r) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.18 : r;
        ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill();
    };
    star(0, 0, s * 0.32); star(-s * 0.36, -s * 0.22, s * 0.1); star(s * 0.34, s * 0.2, s * 0.12);
    star(s * 0.3, -s * 0.3, s * 0.06); star(-s * 0.28, s * 0.3, s * 0.07);
  } else if (kind === 'clock') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.33, Math.sin(a) * s * 0.33);
      ctx.lineTo(Math.cos(a) * s * 0.38, Math.sin(a) * s * 0.38); ctx.stroke();
    }
    ctx.lineWidth *= 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.18, s * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.03, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.3, Math.PI * 0.32, Math.PI * 1.68, false);
    ctx.arc(s * 0.12, -s * 0.0, s * 0.25, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45; ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.46, Math.sin(a) * s * 0.46, s * 0.015, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function starShape(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
}

// ── cover ─────────────────────────────────────────────────────
const coverCache = new Map();

export function coverCanvas(book, W = 512) {
  const key = book.id + W;
  if (coverCache.has(key)) return coverCache.get(key);
  const H = Math.round(W * 1.5);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const p = paletteFor(book);
  const u = W / 512;

  const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
  g.addColorStop(0, p.top); g.addColorStop(1, p.bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // soft light pool + vignette
  const rg = ctx.createRadialGradient(W * 0.55, H * 0.32, 10, W * 0.5, H * 0.45, H * 0.75);
  rg.addColorStop(0, 'rgba(255,230,190,0.16)'); rg.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = ctx.createPattern(grainCanvas(), 'repeat'); ctx.fillRect(0, 0, W, H);

  // hinge shadow
  const hg = ctx.createLinearGradient(0, 0, 34 * u, 0);
  hg.addColorStop(0, 'rgba(0,0,0,0.55)'); hg.addColorStop(0.6, 'rgba(255,255,255,0.06)'); hg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hg; ctx.fillRect(0, 0, 34 * u, H);

  // frames
  ctx.strokeStyle = p.accent; ctx.globalAlpha = 0.75; ctx.lineWidth = 2 * u;
  ctx.strokeRect(34 * u, 30 * u, W - 64 * u, H - 60 * u);
  ctx.globalAlpha = 0.35; ctx.lineWidth = 1 * u;
  ctx.strokeRect(44 * u, 40 * u, W - 84 * u, H - 80 * u);
  ctx.globalAlpha = 1;

  ornament(ctx, p.ornament, W * 0.52, H * 0.31, 230 * u, p);

  // title
  ctx.fillStyle = p.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  let size = 66 * u, lines;
  do {
    ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
    lines = wrap(ctx, book.title, W - 120 * u);
    size -= 2 * u;
  } while ((lines.length > 4 || lines.some((l) => ctx.measureText(l).width > W - 110 * u)) && size > 30 * u);
  size += 2 * u;
  const lh = size * 1.02;
  const ty = H * 0.62 - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => ctx.fillText(l, W * 0.52, ty + i * lh));

  // divider
  const dy = ty + (lines.length - 1) * lh + 34 * u;
  ctx.strokeStyle = p.accent; ctx.lineWidth = 1.5 * u;
  ctx.beginPath(); ctx.moveTo(W * 0.52 - 50 * u, dy); ctx.lineTo(W * 0.52 + 50 * u, dy); ctx.stroke();
  ctx.save(); ctx.translate(W * 0.52, dy); ctx.rotate(Math.PI / 4); ctx.fillStyle = p.accent;
  ctx.fillRect(-4 * u, -4 * u, 8 * u, 8 * u); ctx.restore();

  // author
  ctx.fillStyle = p.ink; ctx.globalAlpha = 0.85;
  ctx.font = `${17 * u}px "Courier Prime", "Courier New", monospace`;
  const author = (book.author || 'from divyansh’s shelf').toUpperCase();
  ctx.letterSpacing = `${3 * u}px`;
  ctx.fillText(author, W * 0.52, H - 74 * u);
  ctx.letterSpacing = '0px';
  ctx.globalAlpha = 1;

  if (book.favourite) {
    ctx.fillStyle = '#f5c66b';
    ctx.shadowColor = 'rgba(255,200,100,0.9)'; ctx.shadowBlur = 18 * u;
    starShape(ctx, W * 0.52, 72 * u, 14 * u);
    ctx.shadowBlur = 0;
  }
  coverCache.set(key, c);
  return c;
}

const spineCache = new Map();
/** Spine canvas, landscape (text runs along the width). */
export function spineCanvas(book, H = 512) {
  const key = book.id + H;
  if (spineCache.has(key)) return spineCache.get(key);
  const W = Math.round(H / 7);
  const c = document.createElement('canvas'); c.width = H; c.height = W; // landscape
  const ctx = c.getContext('2d');
  const p = paletteFor(book);
  const g = ctx.createLinearGradient(0, 0, 0, W);
  g.addColorStop(0, p.bottom); g.addColorStop(0.5, p.top); g.addColorStop(1, p.bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, H, W);
  ctx.fillStyle = ctx.createPattern(grainCanvas(), 'repeat'); ctx.fillRect(0, 0, H, W);
  ctx.fillStyle = p.accent; ctx.globalAlpha = 0.8;
  [18, 26, H - 30, H - 22].forEach((x) => ctx.fillRect(x, 0, 3, W));
  ctx.globalAlpha = 1;
  ctx.fillStyle = p.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let size = W * 0.42;
  ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
  while (ctx.measureText(book.title).width > H - 90 && size > 10) {
    size -= 1; ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
  }
  ctx.fillText(book.title, H / 2, W / 2 + 1);
  spineCache.set(key, c);
  return c;
}

const urlCache = new Map();
/** A URL for <img src>: the real cover if given, else a generated one. */
export function coverURL(book) {
  if (book.coverImage) return Promise.resolve(book.coverImage);
  if (urlCache.has(book.id)) return urlCache.get(book.id);
  const pr = new Promise((res) => {
    const c = coverCanvas(book, 384);
    if (c.toBlob) c.toBlob((b) => res(b ? URL.createObjectURL(b) : c.toDataURL('image/jpeg', 0.86)), 'image/jpeg', 0.86);
    else res(c.toDataURL('image/jpeg', 0.86));
  });
  urlCache.set(book.id, pr);
  return pr;
}

export async function fontsReady(timeout = 2500) {
  if (!document.fonts) return;
  const loads = Promise.all([
    document.fonts.load('600 64px "Cormorant Garamond"'),
    document.fonts.load('italic 600 64px "Cormorant Garamond"'),
    document.fonts.load('18px "Courier Prime"'),
  ]).catch(() => {});
  await Promise.race([loads, new Promise((r) => setTimeout(r, timeout))]);
}
