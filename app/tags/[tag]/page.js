import { listPosts } from '@/lib/posts';
import { safeDecode, tagLabel } from '@/lib/util';
import { PostList, Pager } from '@/components/PostList';

export async function generateMetadata({ params }) {
  return { title: tagLabel(safeDecode((await params).tag)) };
}

export default async function TagPage({ params, searchParams }) {
  const tag = safeDecode((await params).tag);
  const page = Math.min(1000, Math.max(1, parseInt((await searchParams).page, 10) || 1));
  const { posts, hasMore } = await listPosts({ page, tag });
  return (
    <>
      <h1>{tagLabel(tag)}</h1>
      {posts.length ? <PostList posts={posts} /> : <p>No posts yet. Tag a post “{tag}” and it will show here.</p>}
      <Pager base={`/tags/${encodeURIComponent(tag)}`} page={page} hasMore={hasMore} />
    </>
  );
}
