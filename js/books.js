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
//    status             'read' | 'reading' | 'to-read'
//    genre              one of the genre ids in GENRES below
//    note               your personal note ('' shows "note coming soon")
//    spoilerFreeInsight only shown for books you're 'reading'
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
    status: 'read',
    genre: 'literary',
    favourite: true,
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/a-thousand-splendid-suns.jpg',
  },
  {
    title: 'The Kite Runner',
    author: 'Khaled Hosseini',
    status: 'read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/the-kite-runner.jpg',
  },
  {
    title: 'As Long as the Lemon Trees Grow',
    author: 'Zoulfa Katouh',
    status: 'reading',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/as-long-as-the-lemon-trees-grow.jpg',
  },
  {
    title: 'The Stationery Shop of Tehran',
    author: 'Marjan Kamali',
    status: 'to-read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/the-stationery-shop-of-tehran.jpg',
  },
  {
    title: 'A Little Life',
    author: 'Hanya Yanagihara',
    status: 'to-read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/a-little-life.jpg',
  },
  {
    title: 'A Man Called Ove',
    author: 'Fredrik Backman',
    status: 'to-read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/a-man-called-ove.jpg',
  },
  {
    title: 'And the Mountains Echoed',
    author: 'Khaled Hosseini',
    status: 'to-read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/and-the-mountains-echoed.jpg',
  },
  {
    title: 'Norwegian Wood',
    author: 'Haruki Murakami',
    status: 'to-read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/norwegian-wood.jpg',
  },

  // ── Mystery & Thriller ★ favourite genre ─────────────────────
  {
    title: "A Good Girl's Guide to Murder",
    author: 'Holly Jackson',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/a-good-girl-s-guide-to-murder.jpg',
  },
  {
    title: 'Never Lie',
    author: 'Freida McFadden',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/never-lie.jpg',
  },
  {
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/the-silent-patient.jpg',
  },
  {
    title: 'Verity',
    author: 'Colleen Hoover',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/verity.jpg',
  },
  {
    title: 'The Boyfriend',
    author: 'Freida McFadden',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/the-boyfriend.jpg',
  },
  {
    title: 'The Witness',
    author: 'Nora Roberts',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/the-witness.jpg',
  },

  // ── Romance ──────────────────────────────────────────────────
  {
    title: 'It Happened One Summer',
    author: 'Tessa Bailey',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/it-happened-one-summer.jpg',
  },
  {
    title: 'The Fine Print',
    author: 'Lauren Asher',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/the-fine-print.jpg',
  },
  {
    title: 'Things We Never Got Over',
    author: 'Lucy Score',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/things-we-never-got-over.jpg',
  },
  {
    title: 'It Ends With Us',
    author: 'Colleen Hoover',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/it-ends-with-us.jpg',
  },
  {
    title: 'It Starts With Us',
    author: 'Colleen Hoover',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/it-starts-with-us.jpg',
  },
  {
    title: 'Too Good to Be True',
    author: 'Prajakta Koli',
    status: 'to-read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/too-good-to-be-true.jpg',
  },
  {
    title: 'King of Wrath',
    author: 'Ana Huang',
    status: 'read',
    genre: 'romance',
    tag: 'dark romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/king-of-wrath.jpg',
  },
  {
    title: 'The Notebook',
    author: 'Nicholas Sparks',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/the-notebook.jpg',
  },

  // ── Fantasy ──────────────────────────────────────────────────
  {
    title: 'Harry Potter (the series)',
    author: 'J.K. Rowling',
    status: 'read',
    genre: 'fantasy',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/harry-potter-the-series.jpg',
  },

  // ── Classics & Sci-Fi ────────────────────────────────────────
  {
    title: 'The Time Machine',
    author: 'H.G. Wells',
    status: 'read',
    genre: 'classics',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/the-time-machine.jpg',
  },
  {
    title: 'White Nights',
    author: 'Fyodor Dostoevsky',
    status: 'to-read',
    genre: 'classics',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/white-nights.jpg',
  },
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    status: 'read',
    genre: 'classics',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/pride-and-prejudice.jpg',
  },

  // ── Poetry, Prose & Quiet Reads ─────────────────────────────
  {
    title: 'Warmth',
    author: 'Rithvik Singh',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/warmth.jpg',
  },
  {
    title: "I Don't Love You Anymore",
    author: 'Rithvik Singh',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/i-don-t-love-you-anymore.jpg',
  },
  {
    title: "Asmara's Summer",
    author: 'Andaleeb Wajid',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/asmara-s-summer.jpg',
  },
  {
    title: 'Shifting Clouds',
    author: 'Ashoke Mitra',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/shifting-clouds.jpg',
  },
  {
    title: 'From Where I See',
    author: 'Ajay Yadav',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/from-where-i-see.jpg',
  },
  {
    title: 'A Beautiful Mind',
    author: 'Sylvia Nasar',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/a-beautiful-mind.jpg',
  },
  {
    title: 'Tuesdays with Morrie',
    author: 'Mitch Albom',
    status: 'to-read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: 'covers/tuesdays-with-morrie.jpg',
  },
];

// Give every book a stable id + index (don't edit below).
BOOKS.forEach((b, i) => {
  b.index = i;
  b.id = b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
});
