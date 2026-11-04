import { isAuthed, deny } from '../lib/auth.js';
import { DEFAULT_KEYWORDS, DEFAULT_BRAND } from '../lib/defaults.js';

// Shops, keyword bank, brand rules and the post log, kept in Upstash Redis
// (added from Vercel: Storage > Create > Upstash for Redis).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const K = { shops: 'ps:shops', keywords: 'ps:keywords', brand: 'ps:brand', posts: 'ps:posts' };
const MAX_POSTS = 300;

async function kv(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || 'storage error');
  return j.result;
}
async function getJson(key, fallback) {
  const v = await kv(['GET', key]);
  if (v == null) return fallback;
  try { return JSON.parse(v); } catch { return fallback; }
}
const setJson = (key, val) => kv(['SET', key, JSON.stringify(val)]);

async function state() {
  const [shops, keywords, brand, posts] = await Promise.all([
    getJson(K.shops, []), getJson(K.keywords, DEFAULT_KEYWORDS), getJson(K.brand, DEFAULT_BRAND), getJson(K.posts, [])
  ]);
  return { shops, keywords, brand, posts: posts.slice(0, 10), storage: true };
}

const clip = (s, n) => String(s ?? '').slice(0, n);

export default async function handler(req, res) {
  if (!isAuthed(req)) return deny(res);
  if (!URL_ || !TOKEN) {
    if (req.method === 'GET') return res.status(200).json({ shops: [], keywords: DEFAULT_KEYWORDS, brand: DEFAULT_BRAND, posts: [], storage: false });
    return res.status(503).json({ code: 'no_store', error: 'Storage is not connected in Vercel' });
  }
  try {
    if (req.method === 'GET') return res.status(200).json(await state());
    if (req.method !== 'POST') return res.status(405).json({ error: 'Use GET or POST' });

    const { op, id, row, key, text } = req.body || {};
    const safeId = clip(id, 60).replace(/[^\w-]/g, '');
    if (op === 'setShop') {
      if (!safeId || !row || !row.name) return res.status(400).json({ error: 'Shop needs a name' });
      const shops = await getJson(K.shops, []);
      const clean = { id: safeId, name: clip(row.name, 80), town: clip(row.town, 60), brands: clip(row.brands, 160),
        instagram: clip(row.instagram, 60), facebook: clip(row.facebook, 80), tiktok: clip(row.tiktok, 60), linkedin: clip(row.linkedin, 100),
        updatedAt: new Date().toISOString() };
      const i = shops.findIndex(s => s.id === safeId);
      if (i >= 0) shops[i] = clean; else shops.push(clean);
      await setJson(K.shops, shops.slice(0, 300));
    } else if (op === 'deleteShop') {
      const shops = await getJson(K.shops, []);
      await setJson(K.shops, shops.filter(s => s.id !== safeId));
    } else if (op === 'setSettings') {
      if (!['keywords', 'brand'].includes(key)) return res.status(400).json({ error: 'Unknown setting' });
      await setJson(K[key], clip(text, 20000));
    } else if (op === 'logPost') {
      if (!safeId || !row) return res.status(400).json({ error: 'Missing post' });
      const posts = await getJson(K.posts, []);
      const entry = JSON.parse(JSON.stringify(row));
      entry.id = safeId; entry.createdAt = entry.createdAt || new Date().toISOString();
      if (JSON.stringify(entry).length > 60000) return res.status(400).json({ error: 'Post too large' });
      await setJson(K.posts, [entry, ...posts.filter(p => p.id !== safeId)].slice(0, MAX_POSTS));
    } else {
      return res.status(400).json({ error: 'Unknown operation' });
    }
    return res.status(200).json({ ok: true, data: await state() });
  } catch (e) {
    console.error('data error', e);
    return res.status(502).json({ code: 'upstream_error', error: 'Storage error' });
  }
}
