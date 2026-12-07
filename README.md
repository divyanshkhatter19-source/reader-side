# The Reader Side of Divyansh

A personal library website: particle hero, liquid "welcome" text, a candle-lit 3D aisle of books, tilt cards, a suggestion form, and Instagram DM links. It's a static site with no build step. Three.js and GSAP load from CDNs.

## Run it locally

Opening `index.html` directly won't work (ES modules need a server). From this folder, run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Add `?2d` to the URL to preview the 2D fallback.

## Edit books & notes: `js/books.js`

Each book is one block:

```js
{
  title: 'The Kite Runner',
  author: 'Khaled Hosseini',     // '' if unsure
  status: 'read',                // 'read' | 'reading' | 'to-read'
  genre: 'literary',             // literary | mystery | romance | fantasy | classics | poetry
  note: '',                      // ← paste your note here
  spoilerFreeInsight: '',        // shown on 'reading' books
  coverImage: '',                // e.g. 'covers/kite-runner.jpg'
},
```

- **Notes:** paste text between the quotes. Empty notes show a polite "coming soon".
- **Real covers:** drop an image into `/covers` and set `coverImage`. It replaces the generated cover everywhere, including in 3D.
- **New genre:** add it to `GENRES` in the same file. Colours and cover ornaments live in `js/covers.js` (`GENRE_STYLE`).
- **Favourite:** `favourite: true` on one book. The genre with `favourite: true` gets the gold treatment.

## Instagram handle & form: `js/config.js`

- `instagram: 'divyansh.khatter'` is used for every DM button (`ig.me/m/<handle>`).
- `formMode` sets where "Suggest me a book" submissions go (see below).

## Deploy free

**GitHub Pages**
1. Create a repo, push this folder, then go to *Settings → Pages → Deploy from branch → main / root*.
2. Your site is at `https://<username>.github.io/<repo>/`.
3. In `index.html`, replace every `SITE_URL` with that address (without `https://`) so link previews show the image.

**About the suggest form:** Netlify Forms only works when the site is hosted on Netlify. On GitHub Pages the form automatically falls back: it shows the visitor a "Send it in my DMs" button with their suggestion pre-written. To actually store submissions you have two options:
- **Host on Netlify instead (recommended, also free):** go to netlify.com → *Add new site → Import from GitHub* (or drag this folder onto app.netlify.com/drop). Forms appear under *Forms* in the dashboard, and you can turn on email alerts.
- **Stay on GitHub Pages:** create a free form at formspree.io and paste its id into `formspreeId` in `js/config.js`.

## How it's built

| File | What it does |
|---|---|
| `js/app.js` | Boot, filters, toolbar, 2D/3D mode switch |
| `js/world/hero.js` | Particle text (custom shader) |
| `js/world/liquid.js` | Displacement shader for the welcome text |
| `js/world/library.js` | The aisle, books, spin physics, camera path |
| `js/ui/card.js` | Tilt card (pointer + gyroscope), insight reveal |
| `js/ui/contact.js` | Clipboard → DM, form submission |
| `js/covers.js` | Procedural covers |

Performance: the pixel ratio is capped, particle and dust counts scale with the device tier, and the resolution drops automatically if frames lag. Rendering stops when nothing 3D is on screen. Without WebGL, with reduced motion turned on, or if the CDN fails, the site shows the 2D version.

## License

MIT, see [LICENSE](LICENSE).
