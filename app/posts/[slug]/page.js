import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { approvedComments, findMovedPost, getPost, relatedPosts } from '@/lib/posts';
import { isAdmin } from '@/lib/auth';
import { renderMarkdown } from '@/lib/markdown';
import { formatDate, hashTag, safeDecode } from '@/lib/util';
import { siteUrl } from '@/lib/config';
import { ArticleTools } from '@/components/ArticleTools';
import { CommentForm } from '@/components/Forms';
import { PostList } from '@/components/PostList';

async function load(params) {
  const slug = safeDecode((await params).slug);
  const admin = await isAdmin();
  return { slug, post: await getPost(slug, { includeHidden: admin }) };
}

export async function generateMetadata({ params }) {
  const { post } = await load(params);
  if (!post) return { title: 'Not found' };
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const url = `/posts/${encodeURIComponent(post.slug)}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'article', title, description, url, images: post.cover ? [post.cover] : [] },
  };
}

export default async function PostPage({ params }) {
  const { slug, post } = await load(params);
  if (!post) {
    const moved = await findMovedPost(slug);
    if (moved) permanentRedirect(`/posts/${encodeURIComponent(moved.slug)}`);
    notFound();
  }
  const { html, toc } = renderMarkdown(post.body);
  const [comments, related] = await Promise.all([approvedComments(post._id), relatedPosts(post)]);
  const hidden = post.status !== 'published' || post.publishedAt > new Date();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    image: post.cover || undefined,
    url: `${siteUrl()}/posts/${encodeURIComponent(post.slug)}`,
  };
  const thread = (parent) => comments.filter((c) => String(c.parentId || '') === parent);

  return (
    <article className="entry">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      {hidden && <p className="card">Preview: only you can see this draft or scheduled post.</p>}
      <h1 className="glow">{post.title}</h1>
      <p className="muted">
        {post.publishedAt ? formatDate(post.publishedAt) : 'Not published'} · Updated {formatDate(post.updatedAt)} · {post.minutes} min read
      </p>
      <p className="chips">{post.tags.map((t) => <Link key={t} href={`/tags/${encodeURIComponent(t)}`}>{hashTag(t)}</Link>)}</p>
      {post.cover && <img className="cover" src={post.cover} alt={post.coverAlt} />}
      {toc.length > 1 && (
        <details className="card" open>
          <summary>Contents</summary>
          <ul>{toc.map((h) => <li key={h.id} className={`l${h.level}`}><a href={`#${h.id}`}>{h.text}</a></li>)}</ul>
        </details>
      )}
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      {!hidden && <ArticleTools key={post.slug} slug={post.slug} title={post.title} likes={post.likes || 0} />}

      {related.length > 0 && <section><h2>Related posts</h2><PostList posts={related} /></section>}

      {!hidden && (
        <section>
          <h2>Comments ({comments.length})</h2>
          {thread('').map((c) => (
            <div key={String(c._id)} className="card comment">
              <p><strong>{c.name}</strong> <span className="muted">{formatDate(c.createdAt)}</span></p>
              <p className="pre">{c.body}</p>
              {thread(String(c._id)).map((r) => (
                <div key={String(r._id)} className="reply">
                  <p><strong>{r.name}</strong> <span className="muted">{formatDate(r.createdAt)}</span></p>
                  <p className="pre">{r.body}</p>
                </div>
              ))}
              <details><summary>Reply</summary><CommentForm slug={post.slug} parentId={String(c._id)} /></details>
            </div>
          ))}
          <h3>Leave a comment</h3>
          <CommentForm slug={post.slug} />
        </section>
      )}
    </article>
  );
}
