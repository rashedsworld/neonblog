import { allLivePosts } from '@/lib/posts';
import { siteUrl } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const base = siteUrl();
  const posts = await allLivePosts(5000);
  return [{ url: base }, { url: `${base}/habits` }, ...posts.map((p) => ({ url: `${base}/posts/${encodeURIComponent(p.slug)}`, lastModified: p.updatedAt }))];
}
