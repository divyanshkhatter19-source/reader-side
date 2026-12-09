import { CONFIG, igDmUrl, isPhone } from '../config.js';

// ── toast ─────────────────────────────────────────────────────
let toastTimer;
export function toast(title, sub = '') {
  const el = document.getElementById('toast');
  el.querySelector('.toast-title').textContent = title;
  el.querySelector('.toast-sub').textContent = sub;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3800);
}

// ── clipboard (works in Instagram's in-app browser too) ──────
function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.appendChild(ta);
  const range = document.createRange();
  range.selectNodeContents(ta);
  const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  sel.removeAllRanges(); ta.remove();
  return ok;
}

export function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}

/** Copy with every method we have, inside the tap (both sync and async). */
function copyNow(text) {
  const ok = legacyCopy(text);
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).catch(() => {});
  return ok || !!(navigator.clipboard && window.isSecureContext);
}

/**
 * Instagram never lets a website type into a DM (it ignores ?text=), so:
 * 1st tap copies the message and shows a sheet with the paste steps,
 * 2nd tap ("Open Instagram chat") opens the DM, a fresh tap so the app opens.
 */
export function dmWith(message) {
  const copied = copyNow(message);
  const sheet = document.getElementById('dm-sheet');
  const phone = isPhone();
  sheet.querySelector('.dm-msg').textContent = message;
  sheet.querySelector('.dm-copied').textContent = copied ? '✓ Message copied' : 'Copy this message';
  sheet.querySelector('.dm-steps').innerHTML = phone
    ? 'In the chat, <b>long-press the message box</b> → <b>Paste</b> → <b>Send</b>.'
    : 'On my profile click <b>Message</b>, then <b>paste</b> (⌘V / Ctrl V) and send.';
  const go = sheet.querySelector('.dm-go');
  go.textContent = phone ? 'Open Instagram chat' : 'Open my Instagram';
  go.onclick = () => {
    copyNow(message); // again, in case the clipboard was overwritten
    const url = igDmUrl();
    if (phone) location.href = url;
    else { const w = window.open(url, '_blank'); if (w) w.opener = null; else location.href = url; }
    closeDmSheet();
  };
  sheet.querySelector('.dm-copy').onclick = () => {
    const ok = copyNow(message);
    sheet.querySelector('.dm-copied').textContent = ok ? '✓ Copied again' : 'Select the text above to copy';
  };
  sheet.hidden = false;
  requestAnimationFrame(() => sheet.classList.add('open'));
}

export function closeDmSheet() {
  const sheet = document.getElementById('dm-sheet');
  if (!sheet || sheet.hidden) return;
  sheet.classList.remove('open');
  setTimeout(() => { sheet.hidden = true; }, 320);
}

// The ready-made message for "Talk to me about this book": everything Divyansh
// needs to know, so the visitor never has to type it out.
const SHELF = {
  read: 'you’ve read it',
  reading: 'you’re reading it right now',
  'to-read': 'it’s on your To Read pile (the one sitting in your wardrobe 👀)',
};
export function talkMessage(book) {
  const by = book.author ? ` by ${book.author}` : '';
  const fav = book.favourite ? ' (your favourite book!)' : '';
  return `Hey Divyansh! 👋 I found your library website and I want to talk about “${book.title}”${by}${fav}. I saw ${SHELF[book.status] || 'it on your shelf'}. 📖`;
}

// ── rant section ─────────────────────────────────────────────
export function initRant() {
  const sheet = document.getElementById('dm-sheet');
  sheet.querySelectorAll('[data-close-dm]').forEach((el) => el.addEventListener('click', closeDmSheet));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDmSheet(); });
  document.querySelectorAll('[data-dm]').forEach((btn) => {
    btn.addEventListener('click', () => dmWith(btn.dataset.dm));
  });
}

// ── suggest form ─────────────────────────────────────────────
const encode = (data) => new URLSearchParams(data).toString();

async function tryNetlify(data) {
  try {
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: encode({ 'form-name': 'suggest', ...data }),
    });
    return res.ok;
  } catch { return false; }
}

async function tryApi(data) {
  try {
    const res = await fetch('/api/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.ok;
  } catch { return false; }
}

async function tryFormspree(data) {
  if (!CONFIG.formspreeId) return false;
  try {
    const res = await fetch(`https://formspree.io/f/${CONFIG.formspreeId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });
    return res.ok;
  } catch { return false; }
}

export function initSuggest() {
  const form = document.getElementById('suggest-form');
  const done = document.getElementById('suggest-done');
  const btn = form.querySelector('button[type=submit]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.querySelector('[name=bot-field]').value) return;
    const fd = new FormData(form);
    const data = {
      from: fd.get('from').trim(),
      book: fd.get('book').trim(),
      author: (fd.get('author') || '').trim(),
      why: (fd.get('why') || '').trim(),
    };
    if (!data.from || !data.book) return;

    btn.disabled = true; btn.classList.add('loading');
    const mode = CONFIG.formMode;
    let saved = false;
    if (mode === 'api') saved = await tryApi(data);
    if (mode === 'auto' || mode === 'netlify') saved = await tryNetlify(data);
    if (!saved && (mode === 'auto' || mode === 'formspree')) saved = await tryFormspree(data);
    btn.disabled = false; btn.classList.remove('loading');

    const msg = `Hey Divyansh! I think you should read ${data.book}${data.author ? ` by ${data.author}` : ''}.${data.why ? ` Why: ${data.why}` : ''} (from ${data.from})`;
    done.querySelector('.done-book').textContent = data.book;
    done.classList.toggle('as-dm', !saved);
    done.hidden = false;
    form.classList.add('sent');
    const dmBtn = done.querySelector('.done-dm');
    dmBtn.onclick = () => dmWith(msg);
    requestAnimationFrame(() => done.classList.add('show'));
    if (saved) form.reset();
  });

  done.querySelector('.done-again').addEventListener('click', () => {
    done.classList.remove('show');
    done.hidden = true;
    form.classList.remove('sent');
    form.reset();
  });
}
