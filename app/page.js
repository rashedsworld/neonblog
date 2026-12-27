import { listPosts } from '@/lib/posts';
import { SITE_DESCRIPTION } from '@/lib/config';
import { PostList, Pager } from '@/components/PostList';

export default async function Home({ searchParams }) {
  const page = Math.min(1000, Math.max(1, parseInt((await searchParams).page, 10) || 1));
  const { posts, hasMore } = await listPosts({ page });
  return (
    <>
      <h1 className="glow">{SITE_DESCRIPTION}</h1>
      {posts.length ? <PostList posts={posts} featureFirst={page === 1} /> : <p>No posts yet. Sign in at /admin to write one.</p>}
      <Pager base="/" page={page} hasMore={hasMore} />
    </>
  );
}
