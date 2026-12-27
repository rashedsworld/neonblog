export const toEditor = (p = {}) => ({
  id: p._id ? String(p._id) : '',
  title: p.title || '',
  slug: p.slug || '',
  excerpt: p.excerpt || '',
  body: p.body || '',
  tags: (p.tags || []).join(', '),
  cover: p.cover || '',
  coverAlt: p.coverAlt || '',
  seoTitle: p.seoTitle || '',
  seoDescription: p.seoDescription || '',
  status: p.status || 'draft',
  publishedAt: p.publishedAt ? p.publishedAt.toISOString().slice(0, 16) : '',
});
