// The "global view": every book as a CSS-3D object in a grid.
// Also used as the whole library in the 2D fallback.
import { BOOKS } from '../books.js';
import { coverURL, paletteFor, loadCover, spineTone } from '../covers.js';

const STATUS_LABEL = { read: 'Read', reading: 'Currently reading', 'to-read': 'To read' };
const plaque = (s) => `
  <span class="g-plaque s-${s}" aria-hidden="true">
    <span class="gp-k">Reading status</span>
    <span class="gp-main">${STATUS_LABEL[s]}</span>
    ${s === 'to-read' ? '<span class="gp-sub">(sitting in my wardrobe)</span>' : ''}
  </span>`;
let items = [];

export function buildGrid(container, onOpen) {
  container.innerHTML = '';
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const img = en.target.querySelector('img');
          const book = BOOKS[en.target.dataset.index];
          coverURL(book).then((u) => { img.src = u; });
          loadCover(book).then((im) => { if (im) en.target.style.setProperty('--spine', spineTone(book, im).bg); });
          io.unobserve(en.target);
        });
      }, { rootMargin: '300px' })
    : null;

  items = BOOKS.map((book) => {
    const p = paletteFor(book);
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'gbook' + (book.favourite ? ' is-fav' : '');
    el.dataset.index = book.index;
    el.dataset.status = book.status;
    el.style.setProperty('--spine', p.bottom);
    el.style.setProperty('--accent', p.accent);
    el.setAttribute('aria-label', `${book.title}${book.author ? ' by ' + book.author : ''}, ${STATUS_LABEL[book.status]}`);
    el.innerHTML = `${plaque(book.status)}
      <span class="b3d">
        <span class="b-front"><img alt="" loading="lazy" decoding="async"></span>
        <span class="b-spine"></span>
        <span class="b-pages"></span>
        ${book.favourite ? '<span class="b-fav">★</span>' : ''}
        ${book.status === 'reading' ? '<span class="b-ribbon"></span>' : ''}
      </span>
      <span class="g-title">${book.title}</span>`;
    el.addEventListener('click', () => {
      el.classList.remove('spin'); void el.offsetWidth; el.classList.add('spin');
      setTimeout(() => onOpen(book), 380);
    });
    container.appendChild(el);
    if (io) io.observe(el); else coverURL(book).then((u) => { el.querySelector('img').src = u; });
    return { el, book };
  });
  return items;
}

export function filterGrid(match, animate = true) {
  const gsap = window.gsap;
  let shown = 0;
  items.forEach(({ el, book }) => {
    const on = match(book);
    const was = !el.classList.contains('out');
    if (on) shown++;
    if (on === was) return;
    if (!animate || !gsap) { el.classList.toggle('out', !on); return; }
    if (on) {
      el.classList.remove('out');
      gsap.fromTo(el, { opacity: 0, scale: 0.7, y: 24, rotateY: -60 },
        { opacity: 1, scale: 1, y: 0, rotateY: 0, duration: 0.6, ease: 'back.out(1.6)', delay: Math.random() * 0.15, clearProps: 'all' });
    } else {
      gsap.to(el, { opacity: 0, scale: 0.6, y: 30, rotateY: 50, duration: 0.3, ease: 'power2.in',
        onComplete: () => { el.classList.add('out'); gsap.set(el, { clearProps: 'all' }); } });
    }
  });
  return shown;
}
