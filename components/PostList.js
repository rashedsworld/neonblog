import Link from 'next/link';
import { category, cleanTitle, formatDate, hashTag, tagLabel } from '@/lib/util';

// Used when a post has no cover image of its own.
const fallbacks = ['laptop', 'desk', 'alley', 'city'];
const href = (post) => `/posts/${encodeURIComponent(post.slug)}`;
const number = (n) => String(n).padStart(2, '0');

function Chips({ tags }) {
  return (
    <p className="chips">
      {tags.slice(0, 3).map((t) => <Link key={t} href={`/tags/${encodeURIComponent(t)}`} title={hashTag(t)}>{tagLabel(t)}</Link>)}
    </p>
  );
}

function Title({ post, n }) {
  return (
    <Link href={href(post)} className="stretch">
      {n && <span className="num">{number(n)} // </span>}{n ? cleanTitle(post.title) : post.title}
    </Link>
  );
}

export function FeaturedPost({ post, n }) {
  return (
    <article className="hero">
      <img src={post.cover || '/covers/city.jpg'} alt={post.cover ? post.coverAlt : ''} />
      <div className="hero-text">
        <h2><Title post={post} n={n} /></h2>
        <p className="meta">{formatDate(post.publishedAt)} • {post.minutes} min read • {category(post.tags)}</p>
        <Chips tags={post.tags} />
      </div>
    </article>
  );
}

// `start` numbers the cards; leave it out for unnumbered lists.
export function PostList({ posts, start }) {
  return (
    <ul className="grid">
      {posts.map((post, i) => (
        <li key={post.slug} className="card post-card">
          <img src={post.cover || `/covers/${fallbacks[i % fallbacks.length]}.jpg`} alt={post.cover ? post.coverAlt : ''} loading="lazy" />
          <h3><Title post={post} n={start ? start + i : null} /></h3>
          <p className="meta">{formatDate(post.publishedAt)} • {post.minutes} min read</p>
          <Chips tags={post.tags} />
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
