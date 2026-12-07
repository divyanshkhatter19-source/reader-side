// Small procedural textures for the library room.
import * as THREE from 'three';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

export function glowTexture() {
  const [c, g] = mk(128, 128);
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return tex(c);
}

export function woodFloor() {
  const [c, g] = mk(512, 512);
  const planks = 6;
  for (let i = 0; i < planks; i++) {
    const x = (i * 512) / planks, w = 512 / planks;
    const l = 14 + Math.random() * 7;
    g.fillStyle = `hsl(24 38% ${l}%)`; g.fillRect(x, 0, w, 512);
    for (let k = 0; k < 40; k++) {
      g.strokeStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.1})`; g.lineWidth = 1 + Math.random();
      const xx = x + Math.random() * w;
      g.beginPath(); g.moveTo(xx, 0); g.bezierCurveTo(xx + 6, 170, xx - 6, 340, xx + 3, 512); g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, 0, 2, 512);
    const seam = Math.random() * 512; g.fillRect(x, seam, w, 2);
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function rugTexture() {
  const [c, g] = mk(256, 256);
  g.fillStyle = '#4a1014'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#2b080b'; g.fillRect(0, 0, 34, 256); g.fillRect(222, 0, 34, 256);
  g.strokeStyle = '#b8873f'; g.lineWidth = 3;
  [[38, 38], [218, 218]].forEach(([x]) => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); });
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(200,150,80,0.6)';
  [14, 242].forEach((x) => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); });
  // medallion pattern
  g.strokeStyle = 'rgba(210,150,80,0.35)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(128, 30); g.lineTo(190, 128); g.lineTo(128, 226); g.lineTo(66, 128); g.closePath(); g.stroke();
  g.fillStyle = 'rgba(210,150,80,0.3)';
  g.beginPath(); g.arc(128, 128, 14, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.15})`; g.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function spineDecorTexture() {
  const [c, g] = mk(32, 256);
  const lg = g.createLinearGradient(0, 0, 32, 0);
  lg.addColorStop(0, '#9a9a9a'); lg.addColorStop(0.5, '#ffffff'); lg.addColorStop(1, '#8a8a8a');
  g.fillStyle = lg; g.fillRect(0, 0, 32, 256);
  g.fillStyle = 'rgba(255,236,190,0.95)';
  [22, 30, 220, 228].forEach((y) => g.fillRect(0, y, 32, 3));
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(6, 90, 20, 60);
  return tex(c);
}

export function pagesTexture() {
  const [c, g] = mk(64, 256);
  g.fillStyle = '#f2e9d4'; g.fillRect(0, 0, 64, 256);
  for (let x = 0; x < 64; x += 2) { g.fillStyle = `rgba(120,90,50,${0.04 + Math.random() * 0.08})`; g.fillRect(x, 0, 1, 256); }
  return tex(c);
}

export function backCoverTexture(color) {
  const [c, g] = mk(128, 192);
  g.fillStyle = color; g.fillRect(0, 0, 128, 192);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, 128, 192);
  g.strokeStyle = 'rgba(230,190,120,0.35)'; g.strokeRect(10, 10, 108, 172);
  return tex(c);
}

export function signTexture(name, fav) {
  const [c, g] = mk(1024, 256);
  const lg = g.createLinearGradient(0, 0, 0, 256);
  lg.addColorStop(0, '#2a1a10'); lg.addColorStop(1, '#140c07');
  g.fillStyle = lg; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = fav ? '#f2c46e' : '#b88a4a'; g.lineWidth = 8; g.strokeRect(10, 10, 1004, 236);
  g.lineWidth = 2; g.strokeRect(26, 26, 972, 204);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = fav ? '#ffd88a' : '#e7cf9f';
  if (fav) { g.shadowColor = 'rgba(255,190,90,0.9)'; g.shadowBlur = 24; }
  let size = fav ? 74 : 84;
  g.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
  while (g.measureText(name).width > 900 && size > 30) { size -= 2; g.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`; }
  g.fillText(name, 512, fav ? 108 : 132);
  if (fav) {
    g.shadowBlur = 12;
    g.font = `italic 500 40px "Cormorant Garamond", Georgia, serif`;
    g.fillText('★  my favourite genre  ★', 512, 186);
  }
  const t = tex(c); t.anisotropy = 4; return t;
}

// Brass "reading status" plaque that floats above each book.
export const STATUS_TEXT = {
  read: { main: 'READ', sub: '', color: '#f3dcaa', dot: '#e3aa4e' },
  reading: { main: 'CURRENTLY READING', sub: '', color: '#ffb3a3', dot: '#e2553f' },
  'to-read': { main: 'TO READ', sub: '(sitting in my wardrobe)', color: '#cfe0f5', dot: '#8fa6c4' },
};
export function statusTexture(status) {
  const s = STATUS_TEXT[status] || STATUS_TEXT.read;
  const [c, g] = mk(768, 256);
  const lg = g.createLinearGradient(0, 0, 0, 256);
  lg.addColorStop(0, '#2c1c11'); lg.addColorStop(1, '#150d08');
  g.fillStyle = lg; g.fillRect(0, 0, 768, 256);
  g.strokeStyle = '#c99a52'; g.lineWidth = 8; g.strokeRect(6, 6, 756, 244);
  g.lineWidth = 2; g.strokeStyle = 'rgba(201,154,82,.6)'; g.strokeRect(20, 20, 728, 216);
  [[34, 34], [734, 34], [34, 222], [734, 222]].forEach(([x, y]) => { // rivets
    g.fillStyle = '#d9ad66'; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
  });
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#b98f55';
  g.font = '26px "Courier Prime", monospace';
  g.letterSpacing = '8px';
  g.fillText('READING STATUS', 384, s.sub ? 58 : 66);
  g.letterSpacing = '0px';
  let size = s.sub ? 82 : 92;
  g.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
  while (g.measureText(s.main).width > 620 && size > 40) { size -= 2; g.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`; }
  const mainY = s.sub ? 120 : 150;
  g.shadowColor = s.dot; g.shadowBlur = 18;
  g.fillStyle = s.color;
  g.fillText(s.main, 384 + 16, mainY);
  g.shadowBlur = 0;
  const w = g.measureText(s.main).width;
  g.fillStyle = s.dot; g.beginPath(); g.arc(384 + 16 - w / 2 - 28, mainY - 4, 10, 0, Math.PI * 2); g.fill();
  if (s.sub) {
    g.fillStyle = '#c9d7ea';
    g.font = 'italic 600 46px "Cormorant Garamond", Georgia, serif';
    g.fillText(s.sub, 384, 190);
  }
  const t = tex(c); t.anisotropy = 4; return t;
}

export function endWindowTexture() {
  const [c, g] = mk(512, 512);
  g.fillStyle = '#140d08'; g.fillRect(0, 0, 512, 512);
  const path = () => { g.beginPath(); g.moveTo(166, 470); g.lineTo(166, 210); g.arc(256, 210, 90, Math.PI, 0); g.lineTo(346, 470); g.closePath(); };
  path();
  const r = g.createRadialGradient(256, 200, 10, 256, 260, 260);
  r.addColorStop(0, '#dfe8f5'); r.addColorStop(0.35, '#7d96bf'); r.addColorStop(1, '#1b2640');
  g.fillStyle = r; g.fill();
  g.save(); path(); g.clip();
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(170 + Math.random() * 170, 130 + Math.random() * 330, 1.5, 1.5); }
  g.fillStyle = '#f6f1e2'; g.beginPath(); g.arc(300, 200, 20, 0, Math.PI * 2); g.fill();
  g.restore();
  g.strokeStyle = '#140d08'; g.lineWidth = 8;
  [[256, 120, 256, 470], [166, 300, 346, 300], [166, 390, 346, 390]].forEach(([a, b, cc, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(cc, d); g.stroke(); });
  g.lineWidth = 14; path(); g.stroke();
  g.fillStyle = 'rgba(233,173,90,0.85)';
  g.font = 'italic 500 26px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center';
  g.fillText('the end of the aisle (for now)', 256, 500);
  return tex(c);
}

export function doorSignTexture() {
  const [c, g] = mk(1024, 200);
  g.fillStyle = '#1b110a'; g.fillRect(0, 0, 1024, 200);
  g.strokeStyle = '#c99a52'; g.lineWidth = 6; g.strokeRect(8, 8, 1008, 184);
  g.fillStyle = '#ecd3a0'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 78px "Cormorant Garamond", Georgia, serif`;
  g.fillText("Divyansh's Library", 512, 92);
  g.font = `22px "Courier Prime", monospace`; g.fillStyle = '#b98f55';
  g.fillText('· QUIET PLEASE · RANTS WELCOME ·', 512, 158);
  return tex(c);
}
