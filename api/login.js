import { checkPasscode, sessionToken } from '../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!process.env.APP_PASSCODE) {
    return res.status(503).json({ code: 'no_passcode', error: 'APP_PASSCODE is not set in Vercel' });
  }
  const code = req.body && typeof req.body.code === 'string' ? req.body.code : '';
  // Small fixed delay slows down guessing.
  await new Promise(r => setTimeout(r, 400));
  if (!checkPasscode(code)) return res.status(401).json({ code: 'bad_passcode', error: 'Wrong passcode' });
  res.setHeader('Set-Cookie', `ps_session=${sessionToken()}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`);
  res.status(200).json({ ok: true });
}
