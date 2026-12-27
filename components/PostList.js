import Link from 'next/link';
import { formatDate } from '@/lib/util';

export function PostList({ posts, featureFirst = false }) {
  return (
    <ul className="grid">
      {posts.map((post, i) => (
        <li key={post.slug} className={`card${featureFirst && i === 0 ? ' featured' : ''}`}>
          {post.cover && <img src={post.cover} alt={post.coverAlt} loading="lazy" />}
          <h2><Link href={`/posts/${post.slug}`}>{post.title}</Link></h2>
          <p>{post.excerpt}</p>
          <p className="muted">{formatDate(post.publishedAt)} · {post.minutes} min read</p>
          <p className="chips">{post.tags.map((t) => <Link key={t} href={`/tags/${encodeURIComponent(t)}`}>#{t}</Link>)}</p>
        </li>
      ))}
    </ul>
  );
}

export function Pager({ base, page, hasMore }) {
  return (
    <nav className="row" aria-label="Pages">
      {page > 1 && <Link href={`${base}?page=${page - 1}`}>← Newer</Link>}
      {hasMore && <Link href={`${base}?page=${page + 1}`}>Older →</Link>}
    </nav>
  );
}
