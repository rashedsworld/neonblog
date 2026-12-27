export const SITE_NAME = 'Neon Blog';
export const SITE_DESCRIPTION = 'Ideas from the edge of the future.';
export const PAGE_SIZE = 9;
export function siteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000')).replace(/\/$/, '');
}
