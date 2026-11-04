import crypto from 'node:crypto';

// The session cookie is an HMAC of a fixed label, keyed by SESSION_SECRET (or the passcode).
// Changing the passcode or secret logs every device out.
function secret() {
  return process.env.SESSION_SECRET || process.env.APP_PASSCODE || '';
}

export function sessionToken() {
  return crypto.createHmac('sha256', secret()).update('post-studio-session-v1').digest('hex');
}

function same(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function checkPasscode(code) {
  const pass = process.env.APP_PASSCODE || '';
  return pass.length > 0 && same(code || '', pass);
}

export function isAuthed(req) {
  if (!secret()) return false;
  const cookie = req.headers.cookie || '';
  const m = cookie.match(/(?:^|;\s*)ps_session=([a-f0-9]{64})/);
  return !!m && same(m[1], sessionToken());
}

export function deny(res) {
  res.status(401).json({ code: 'not_granted', error: 'Passcode needed' });
}
