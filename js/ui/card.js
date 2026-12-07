import { GENRES } from '../books.js';
import { coverURL } from '../covers.js';
import { dmWith, talkMessage } from './contact.js';

const STATUS_LABEL = { read: 'Read', reading: 'Currently reading', 'to-read': 'To read · sitting in my wardrobe' };
const genreName = (id) => (GENRES.find((g) => g.id === id) || {}).name || id;
const isFavGenre = (id) => !!(GENRES.find((g) => g.id === id) || {}).favourite;

let layer, card, current, lastFocus, onCloseCb;
const tilt = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };
let gyroAsked = false, gyroBase = null, gyroOn = false;

function setTiltTarget(nx, ny) { // -1..1
  tilt.tx = Math.max(-1, Math.min(1, nx));
  tilt.ty = Math.max(-1, Math.min(1, ny));
}

function tiltLoop() {
  tilt.x += (tilt.tx - tilt.x) * 0.12;
  tilt.y += (tilt.ty - tilt.y) * 0.12;
  card.style.setProperty('--rx', `${(-tilt.y * 9).toFixed(2)}deg`);
  card.style.setProperty('--ry', `${(tilt.x * 11).toFixed(2)}deg`);
  card.style.setProperty('--gx', `${(50 + tilt.x * 40).toFixed(1)}%`);
  card.style.setProperty('--gy', `${(40 + tilt.y * 40).toFixed(1)}%`);
  tilt.raf = requestAnimationFrame(tiltLoop);
}

function onOrient(e) {
  if (e.gamma == null || e.beta == null) return;
  if (!gyroBase) gyroBase = { b: e.beta, g: e.gamma };
  gyroOn = true;
  setTiltTarget((e.gamma - gyroBase.g) / 22, (e.beta - gyroBase.b) / 22);
}

function askGyro() {
  // Must be called inside a tap (iOS asks permission once).
  if (gyroAsked) return; gyroAsked = true;
  if (!matchMedia('(pointer: coarse)').matches) return;
  const D = window.DeviceOrientationEvent;
  if (!D) return;
  if (typeof D.requestPermission === 'function') {
    D.requestPermission().then((s) => { if (s === 'granted') addEventListener('deviceorientation', onOrient); }).catch(() => {});
  } else addEventListener('deviceorientation', onOrient);
}

function splitWords(el, text) {
  el.textContent = '';
  text.split(/\s+/).forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'w'; s.style.setProperty('--i', i);
    s.textContent = w + ' ';
    el.appendChild(s);
  });
}

export function initCard() {
  layer = document.getElementById('card-layer');
  card = layer.querySelector('.card');
  layer.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeCard));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !layer.hidden) closeCard(); });

  const stage = layer.querySelector('.card-stage');
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && gyroOn) return;
    if (e.pointerType !== 'mouse' && !e.target.closest('.card-cover')) return;
    const r = card.getBoundingClientRect();
    setTiltTarget(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  });
  stage.addEventListener('pointerleave', () => { if (!gyroOn) setTiltTarget(0, 0); });
  layer.querySelector('.card-cover').addEventListener('pointerup', () => { if (!gyroOn) setTiltTarget(0, 0); });

  layer.querySelector('.card-talk').addEventListener('click', () => current && dmWith(talkMessage(current)));
  layer.querySelector('.insight-btn').addEventListener('click', revealInsight);
}

function revealInsight() {
  const box = layer.querySelector('.insight');
  if (box.classList.contains('open')) return;
  const text = current.spoilerFreeInsight ||
    'Divyansh is still mid-book and hasn’t written this one yet. Check back soon (or DM him to hurry up).';
  splitWords(box.querySelector('.insight-text'), text);
  box.classList.add('open');
}

export function openCard(book, { onClose } = {}) {
  current = book; onCloseCb = onClose;
  lastFocus = document.activeElement;
  askGyro();
  gyroBase = null;

  const img = layer.querySelector('.card-cover img');
  img.alt = `Cover of ${book.title}`;
  img.removeAttribute('src');
  coverURL(book).then((u) => { if (current === book) img.src = u; });

  layer.querySelector('.card-title').textContent = book.title;
  const au = layer.querySelector('.card-author');
  au.textContent = book.author ? `by ${book.author}` : '';
  au.hidden = !book.author;

  const st = layer.querySelector('.card-status');
  st.textContent = STATUS_LABEL[book.status] || book.status;
  st.dataset.status = book.status;
  const gn = layer.querySelector('.card-genre');
  gn.textContent = genreName(book.genre) + (book.tag ? ` · ${book.tag}` : '');
  gn.classList.toggle('fav', isFavGenre(book.genre));
  layer.querySelector('.card-fav').hidden = !book.favourite;
  card.classList.toggle('is-fav', !!book.favourite);
  card.dataset.genre = book.genre;

  const note = layer.querySelector('.card-note p');
  note.textContent = book.note || 'Divyansh hasn’t written his note for this one yet. Ask him about it!';
  note.classList.toggle('placeholder', !book.note);

  const ins = layer.querySelector('.insight');
  ins.hidden = book.status !== 'reading';
  ins.classList.remove('open');
  ins.querySelector('.insight-text').textContent = '';

  layer.querySelector('.card-catalog').textContent =
    `No. ${String(book.index + 1).padStart(3, '0')} · ${book.genre.toUpperCase()}`;

  layer.hidden = false;
  document.documentElement.classList.add('card-open');
  requestAnimationFrame(() => layer.classList.add('open'));
  cancelAnimationFrame(tilt.raf); tilt.raf = requestAnimationFrame(tiltLoop);
  setTiltTarget(0.35, -0.2); setTimeout(() => { if (!gyroOn) setTiltTarget(0, 0); }, 450);
  layer.querySelector('.card-scroll').scrollTop = 0;
  setTimeout(() => layer.querySelector('.card-close').focus({ preventScroll: true }), 50);
}

export function closeCard() {
  if (layer.hidden) return;
  layer.classList.remove('open');
  document.documentElement.classList.remove('card-open');
  setTimeout(() => {
    layer.hidden = true;
    cancelAnimationFrame(tilt.raf);
  }, 380);
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  if (onCloseCb) onCloseCb();
}
