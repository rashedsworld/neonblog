import { listPosts } from '@/lib/posts';
import { safeDecode } from '@/lib/util';
import { PostList, Pager } from '@/components/PostList';

export async function generateMetadata({ params }) {
  return { title: `#${safeDecode((await params).tag)}` };
}

export default async function TagPage({ params, searchParams }) {
  const tag = safeDecode((await params).tag);
  const page = Math.min(1000, Math.max(1, parseInt((await searchParams).page, 10) || 1));
  const { posts, hasMore } = await listPosts({ page, tag });
  return (
    <>
      <h1>#{tag}</h1>
      {posts.length ? <PostList posts={posts} /> : <p>No posts with this tag.</p>}
      <Pager base={`/tags/${encodeURIComponent(tag)}`} page={page} hasMore={hasMore} />
    </>
  );
}
