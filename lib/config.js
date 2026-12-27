export const SITE_NAME = 'Neon Pulse';
export const SITE_DESCRIPTION = 'A personal daily log: life, tech, habits and reflections.';
export const PAGE_SIZE = 10; // 1 featured post + 3 rows of 3
export const TIME_ZONE = process.env.SITE_TZ || 'Asia/Dhaka';
export const STREAK_GOAL = 21; // the streak ring is full at this many days
export function siteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000')).replace(/\/$/, '');
}
