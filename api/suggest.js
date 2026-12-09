// POST /api/suggest — saves one "Suggest me a book" slip to the private Blob store.
// No monthly cap: each suggestion is a small JSON file only the /admin page can read.
import { put } from '@vercel/blob';

const clip = (v, n) => String(v ?? '').trim().slice(0, n);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  // bots fill the hidden field; pretend it worked and drop it
  if (body['bot-field']) return res.status(200).json({ ok: true });

  const s = {
    from: clip(body.from, 80),
    book: clip(body.book, 160),
    author: clip(body.author, 120),
    why: clip(body.why, 1200),
  };
  if (!s.from || !s.book) return res.status(400).json({ ok: false, error: 'Name and book are required.' });

  const at = new Date();
  const id = `${at.getTime()}-${Math.random().toString(36).slice(2, 8)}`;
  try {
    await put(`suggestions/${id}.json`, JSON.stringify({ id, at: at.toISOString(), ...s }), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
    });
  } catch (e) {
    console.error('suggest: save failed', e);
    return res.status(500).json({ ok: false });
  }
  return res.status(200).json({ ok: true });
}
