import { isAuthed, deny } from '../lib/auth.js';

// Writes captions, keywords, hashtags and on-image text.
// The page sends the full instruction (prompt) plus up to 6 JPEG photos as base64.
const MAX_IMAGES = 6;
const MAX_PROMPT = 70000;
const MAX_IMAGE_B64 = 1_500_000; // about 1.1 MB per photo

function parseJson(text) {
  const t = String(text || '').trim();
  try { return JSON.parse(t); } catch {}
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) { try { return JSON.parse(fence[1]); } catch {} }
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!isAuthed(req)) return deny(res);
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ code: 'no_key', error: 'ANTHROPIC_API_KEY is not set in Vercel' });

  const { prompt, images } = req.body || {};
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > MAX_PROMPT) {
    return res.status(400).json({ code: 'invalid_request', error: 'Missing or oversized prompt' });
  }
  const imgs = Array.isArray(images) ? images.slice(0, MAX_IMAGES).filter(s => typeof s === 'string' && s.length < MAX_IMAGE_B64) : [];

  const content = imgs.map(data => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } }));
  content.push({ type: 'text', text: prompt + '\n\nReply with only the JSON object, no other text.' });

  const base = process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com';
  let r;
  try {
    r = await fetch(`${base}/v1/messages`, {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
        max_tokens: 3000,
        messages: [{ role: 'user', content }]
      })
    });
  } catch (e) {
    return res.status(502).json({ code: 'upstream_error', error: 'Could not reach the caption service' });
  }

  const body = await r.json().catch(() => null);
  if (!r.ok) {
    const code = r.status === 429 || r.status === 529 ? 'rate_limited' : r.status === 401 ? 'no_key' : 'upstream_error';
    console.error('Anthropic error', r.status, body && body.error);
    return res.status(r.status === 429 ? 429 : 502).json({ code, error: (body && body.error && body.error.message) || 'Caption service error' });
  }
  const text = (body.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const result = parseJson(text);
  if (!result) return res.status(502).json({ code: 'invalid_json', error: 'Reply was not JSON' });
  res.status(200).json({ result, usage: body.usage || null });
}
