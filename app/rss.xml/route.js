import { allLivePosts } from '@/lib/posts';
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from '@/lib/config';

export const dynamic = 'force-dynamic';
const x = (s) => String(s || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

export async function GET() {
  const base = siteUrl();
  const items = (await allLivePosts(30)).map((p) => {
    const url = `${base}/posts/${encodeURIComponent(p.slug)}`;
    return `<item><title>${x(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${p.publishedAt.toUTCString()}</pubDate><description>${x(p.excerpt)}</description></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${x(SITE_NAME)}</title><link>${base}</link><description>${x(SITE_DESCRIPTION)}</description>${items.join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
