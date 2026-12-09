// POST /api/admin — the /admin page's only door. Every request carries the password,
// which is checked against the ADMIN_PASSWORD environment variable set in Vercel.
//   { password, action: 'list' }            → all suggestions, newest first
//   { password, action: 'delete', id }      → removes one suggestion
import { createHash, timingSafeEqual } from 'node:crypto';
import { list, get, del } from '@vercel/blob';

const sha = (s) => createHash('sha256').update(String(s)).digest();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function passwordOk(given) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || typeof given !== 'string' || !given) return false;
  return timingSafeEqual(sha(given), sha(real));
}

async function readAll() {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix: 'suggestions/', cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const out = await Promise.all(blobs.map(async (b) => {
    try {
      const r = await get(b.pathname, { access: 'private', useCache: false });
      if (!r || r.statusCode !== 200) return null;
      return JSON.parse(await new Response(r.stream).text());
    } catch { return null; }
  }));
  return out.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ ok: false, error: 'ADMIN_PASSWORD is not set in Vercel yet.' });
  }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  if (!passwordOk(body.password)) {
    await sleep(800); // slows down password guessing
    return res.status(401).json({ ok: false, error: 'Wrong password.' });
  }

  try {
    if (body.action === 'delete') {
      if (!/^[0-9]+-[a-z0-9]+$/.test(String(body.id || ''))) return res.status(400).json({ ok: false });
      await del(`suggestions/${body.id}.json`);
      return res.status(200).json({ ok: true });
    }
    return res.status(200).json({ ok: true, suggestions: await readAll() });
  } catch (e) {
    console.error('admin: failed', e);
    return res.status(500).json({ ok: false, error: 'Could not reach the suggestion store.' });
  }
}
