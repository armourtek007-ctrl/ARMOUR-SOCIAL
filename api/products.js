import { isAuthed, deny } from '../lib/auth.js';
import { readFile } from 'node:fs/promises';

// Live product list from the store's public product feed (published products only).
// Falls back to the saved list in lib/products.json if the store can't be reached.
export default async function handler(req, res) {
  if (!isAuthed(req)) return deny(res);
  const store = (process.env.STORE_URL || 'https://armour-ride.com').replace(/\/$/, '');
  try {
    const items = [];
    for (let page = 1; page <= 10; page++) {
      const r = await fetch(`${store}/products.json?limit=250&page=${page}`, { headers: { 'user-agent': 'PostStudio/1.0' } });
      if (!r.ok) throw new Error('status ' + r.status);
      const { products = [] } = await r.json();
      for (const p of products) {
        const prices = (p.variants || []).map(v => Number(v.price)).filter(n => !isNaN(n));
        items.push({ t: p.title, h: p.handle, p: prices.length ? Math.min(...prices) : 0 });
      }
      if (products.length < 250) break;
    }
    if (!items.length) throw new Error('empty');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({ items, fallback: false });
  } catch (e) {
    const saved = JSON.parse(await readFile(new URL('../lib/products.json', import.meta.url), 'utf8'));
    return res.status(200).json({ items: saved.items, fallback: true });
  }
}
