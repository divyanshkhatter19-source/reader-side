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
  { id: 'literary', name: 'Literary & Historical Fiction', favourite: true },
  { id: 'mystery',  name: 'Mystery & Thriller' },
  { id: 'romance',  name: 'Romance' },
  { id: 'fantasy',  name: 'Fantasy' },
  { id: 'classics', name: 'Classics & Sci-Fi' },
  { id: 'poetry',   name: 'Poetry, Prose & Quiet Reads' },
];

export const BOOKS = [
  // ── Literary & Historical Fiction ★ favourite genre ─────────
  {
    title: 'A Thousand Splendid Suns',
    author: 'Khaled Hosseini',
    status: 'read',
    genre: 'literary',
    favourite: true,
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'The Kite Runner',
    author: 'Khaled Hosseini',
    status: 'read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'As Long as the Lemon Trees Grow',
    author: 'Zoulfa Katouh',
    status: 'reading',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'The Stationery Shop of Tehran',
    author: 'Marjan Kamali',
    status: 'to-read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'A Little Life',
    author: 'Hanya Yanagihara',
    status: 'to-read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'A Man Called Ove',
    author: 'Fredrik Backman',
    status: 'to-read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'And the Mountains Echoed',
    author: 'Khaled Hosseini',
    status: 'to-read',
    genre: 'literary',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },

  // ── Mystery & Thriller ───────────────────────────────────────
  {
    title: "A Good Girl's Guide to Murder",
    author: 'Holly Jackson',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'Never Lie',
    author: 'Freida McFadden',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'Verity',
    author: 'Colleen Hoover',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'The Boyfriend',
    author: 'Freida McFadden',
    status: 'read',
    genre: 'mystery',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },

  // ── Romance ──────────────────────────────────────────────────
  {
    title: 'It Happened One Summer',
    author: 'Tessa Bailey',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'The Fine Print',
    author: 'Lauren Asher',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'Things We Never Got Over',
    author: 'Lucy Score',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'It Ends With Us',
    author: 'Colleen Hoover',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'It Starts With Us',
    author: 'Colleen Hoover',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'Too Good to Be True',
    author: '',
    status: 'read',
    genre: 'romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'King of Wrath',
    author: 'Ana Huang',
    status: 'read',
    genre: 'romance',
    tag: 'dark romance',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },

  // ── Fantasy ──────────────────────────────────────────────────
  {
    title: 'Harry Potter (the series)',
    author: 'J.K. Rowling',
    status: 'read',
    genre: 'fantasy',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },

  // ── Classics & Sci-Fi ────────────────────────────────────────
  {
    title: 'The Time Machine',
    author: 'H.G. Wells',
    status: 'read',
    genre: 'classics',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'White Nights',
    author: 'Fyodor Dostoevsky',
    status: 'read',
    genre: 'classics',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },

  // ── Poetry, Prose & Quiet Reads ─────────────────────────────
  {
    title: 'Warmth',
    author: '',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: "I Don't Love You Anymore",
    author: '',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: "Asmara's Summer",
    author: '',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'Shifting Clouds',
    author: '',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
  {
    title: 'From Where I See',
    author: '',
    status: 'read',
    genre: 'poetry',
    note: '',
    spoilerFreeInsight: '',
    coverImage: '',
  },
];

// Give every book a stable id + index (don't edit below).
BOOKS.forEach((b, i) => {
  b.index = i;
  b.id = b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
});
