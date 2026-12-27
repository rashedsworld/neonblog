import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_SECONDS = 60 * 60 * 24 * 7;
const digest = (s) => createHash('sha256').update(String(s)).digest();
export const sameText = (a, b) => timingSafeEqual(digest(a), digest(b));

function secret() {
  const s = process.env.SESSION_SECRET || '';
  if (s.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters');
  // Changing the admin password also signs everyone out.
  return s + (process.env.ADMIN_PASSWORD || '');
}
const sign = (value) => createHmac('sha256', secret()).update(value).digest('base64url');

export function createToken(now = Date.now()) {
  const expires = String(Math.floor(now / 1000) + SESSION_SECONDS);
  return `${expires}.${sign(expires)}`;
}
export function verifyToken(token, now = Date.now()) {
  const [expires, mac] = String(token || '').split('.');
  if (!expires || !mac) return false;
  return sameText(mac, sign(expires)) && Number(expires) > now / 1000;
}
