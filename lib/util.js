import { TIME_ZONE } from './config.js';
export function slugify(text) {
  return String(text).toLowerCase().normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}
export const readingTime = (body) => Math.max(1, Math.round(body.trim().split(/\s+/).length / 220));
export const parseTags = (text) => [...new Set(String(text).split(',').map(slugify).filter(Boolean))].slice(0, 8);
export const formatDate = (d) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: TIME_ZONE }).format(new Date(d));
// Today (or any moment) as YYYY-MM-DD in the site's time zone.
export const dayKey = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(d);
export const previousDay = (key) => new Date(Date.parse(`${key}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
// Removes a hand-typed number such as "01. " so it isn't shown twice.
export const cleanTitle = (t) => String(t).replace(/^\s*\d{1,3}\s*(\.|\)|\/\/)\s+/, '');
const words = (tag) => tag.split('-').map((w) => (w === 'ai' ? 'AI' : w.charAt(0).toUpperCase() + w.slice(1)));
export const tagLabel = (tag) => words(tag).join(' ');
export const hashTag = (tag) => `#${words(tag).join('')}`;
export const category = (tags) =>
  tags.includes('life-tech') ? 'Life & Tech' : tags.includes('reflections') ? 'Reflections' : 'Personal Log';
export function timeAgo(d) {
  const m = Math.max(0, Math.floor((Date.now() - new Date(d)) / 60000));
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`;
}
export const isEmail = (s) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export function safeDecode(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}
