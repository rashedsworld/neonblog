export function slugify(text) {
  return String(text).toLowerCase().normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}
export const readingTime = (body) => Math.max(1, Math.round(body.trim().split(/\s+/).length / 220));
export const parseTags = (text) => [...new Set(String(text).split(',').map(slugify).filter(Boolean))].slice(0, 8);
export const formatDate = (d) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(d));
export const isEmail = (s) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export function safeDecode(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}
