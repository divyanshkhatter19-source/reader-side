// ═════════════════════════════════════════════════════════════
//  DIVYANSH'S LIBRARY — all books live here.
//
//  To add a book: copy any { ... } block, paste it inside the
//  list, and change the fields. Order inside a genre = order on
//  the shelf.
//
//  Fields
//    title              (required)
//    author             (optional — leave '' if unsure)
//    genre              one of the genre ids in GENRES below
//    coverImage         optional path, e.g. 'covers/kite-runner.jpg'
//                       (drop the image into the /covers folder)
//    favourite          true for your favourite book (only one)
// ═════════════════════════════════════════════════════════════

export const GENRES = [
  { id: 'literary', name: 'Literary & Historical Fiction' },
  { id: 'mystery',  name: 'Mystery & Thriller', favourite: true },
  { id: 'romance',  name: 'Romance' },
  { id: 'fantasy',  name: 'Fantasy' },
  { id: 'classics', name: 'Classics & Sci-Fi' },
  { id: 'poetry',   name: 'Poetry, Prose & Quiet Reads' },
];

export const BOOKS = [
  // ── Literary & Historical Fiction ────────────────────────────
  {
    title: 'A Thousand Splendid Suns',
    author: 'Khaled Hosseini',
    genre: 'literary',
    favourite: true,
    coverImage: 'covers/a-thousand-splendid-suns.jpg',
  },
  {
    title: 'The Kite Runner',
    author: 'Khaled Hosseini',
    genre: 'literary',
    coverImage: 'covers/the-kite-runner.jpg',
  },
  {
    title: 'A Little Life',
    author: 'Hanya Yanagihara',
    genre: 'literary',
    coverImage: 'covers/a-little-life.jpg',
  },
  {
    title: 'The Stationery Shop of Tehran',
    author: 'Marjan Kamali',
    genre: 'literary',
    coverImage: 'covers/the-stationery-shop-of-tehran.jpg',
  },
  {
    title: 'And the Mountains Echoed',
    author: 'Khaled Hosseini',
    genre: 'literary',
    coverImage: 'covers/and-the-mountains-echoed.jpg',
  },
  {
    title: 'Norwegian Wood',
    author: 'Haruki Murakami',
    genre: 'literary',
    coverImage: 'covers/norwegian-wood.jpg',
  },

  // ── Mystery & Thriller ★ favourite genre ─────────────────────
  {
    title: "A Good Girl's Guide to Murder",
    author: 'Holly Jackson',
    genre: 'mystery',
    coverImage: 'covers/a-good-girl-s-guide-to-murder.jpg',
  },
  {
    title: 'Never Lie',
    author: 'Freida McFadden',
    genre: 'mystery',
    coverImage: 'covers/never-lie.jpg',
  },
  {
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    genre: 'mystery',
    coverImage: 'covers/the-silent-patient.jpg',
  },
  {
    title: 'Verity',
    author: 'Colleen Hoover',
    genre: 'mystery',
    coverImage: 'covers/verity.jpg',
  },
  {
    title: 'The Boyfriend',
    author: 'Freida McFadden',
    genre: 'mystery',
    coverImage: 'covers/the-boyfriend.jpg',
  },
  {
    title: 'The Witness',
    author: 'Nora Roberts',
    genre: 'mystery',
    coverImage: 'covers/the-witness.jpg',
  },

  // ── Romance ──────────────────────────────────────────────────
  {
    title: 'It Happened One Summer',
    author: 'Tessa Bailey',
    genre: 'romance',
    coverImage: 'covers/it-happened-one-summer.jpg',
  },
  {
    title: 'The Fine Print',
    author: 'Lauren Asher',
    genre: 'romance',
    coverImage: 'covers/the-fine-print.jpg',
  },
  {
    title: 'Things We Never Got Over',
    author: 'Lucy Score',
    genre: 'romance',
    coverImage: 'covers/things-we-never-got-over.jpg',
  },
  {
    title: 'It Ends With Us',
    author: 'Colleen Hoover',
    genre: 'romance',
    coverImage: 'covers/it-ends-with-us.jpg',
  },
  {
    title: 'It Starts With Us',
    author: 'Colleen Hoover',
    genre: 'romance',
    coverImage: 'covers/it-starts-with-us.jpg',
  },
  {
    title: 'Too Good to Be True',
    author: 'Prajakta Koli',
    genre: 'romance',
    coverImage: 'covers/too-good-to-be-true.jpg',
  },
  {
    title: 'King of Wrath',
    author: 'Ana Huang',
    genre: 'romance',
    tag: 'dark romance',
    coverImage: 'covers/king-of-wrath.jpg',
  },
  {
    title: 'The Notebook',
    author: 'Nicholas Sparks',
    genre: 'romance',
    coverImage: 'covers/the-notebook.jpg',
  },

  // ── Fantasy ──────────────────────────────────────────────────
  {
    title: 'Harry Potter (the series)',
    author: 'J.K. Rowling',
    genre: 'fantasy',
    coverImage: 'covers/harry-potter-the-series.jpg',
  },

  // ── Classics & Sci-Fi ────────────────────────────────────────
  {
    title: 'The Time Machine',
    author: 'H.G. Wells',
    genre: 'classics',
    coverImage: 'covers/the-time-machine.jpg',
  },
  {
    title: 'White Nights',
    author: 'Fyodor Dostoevsky',
    genre: 'classics',
    coverImage: 'covers/white-nights.jpg',
  },
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    genre: 'classics',
    coverImage: 'covers/pride-and-prejudice.jpg',
  },

  // ── Poetry, Prose & Quiet Reads ─────────────────────────────
  {
    title: 'Warmth',
    author: 'Rithvik Singh',
    genre: 'poetry',
    coverImage: 'covers/warmth.jpg',
  },
  {
    title: "I Don't Love You Anymore",
    author: 'Rithvik Singh',
    genre: 'poetry',
    coverImage: 'covers/i-don-t-love-you-anymore.jpg',
  },
  {
    title: "Asmara's Summer",
    author: 'Andaleeb Wajid',
    genre: 'poetry',
    coverImage: 'covers/asmara-s-summer.jpg',
  },
  {
    title: 'Shifting Clouds',
    author: 'Ashoke Mitra',
    genre: 'poetry',
    coverImage: 'covers/shifting-clouds.jpg',
  },
  {
    title: 'From Where I See',
    author: 'Ajay Yadav',
    genre: 'poetry',
    coverImage: 'covers/from-where-i-see.jpg',
  },
  {
    title: 'A Beautiful Mind',
    author: 'Sylvia Nasar',
    genre: 'poetry',
    coverImage: 'covers/a-beautiful-mind.jpg',
  },
  {
    title: 'Tuesdays with Morrie',
    author: 'Mitch Albom',
    genre: 'poetry',
    coverImage: 'covers/tuesdays-with-morrie.jpg',
  },
];

// Give every book a stable id + index (don't edit below).
BOOKS.forEach((b, i) => {
  b.index = i;
  b.id = b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
});
