import { listPosts, topTags } from '@/lib/posts';
import { getHabits } from '@/lib/habits';
import { PAGE_SIZE, SITE_DESCRIPTION, SITE_NAME } from '@/lib/config';
import { FeaturedPost, PostList, Pager } from '@/components/PostList';
import { StatsCard, TopicsCard } from '@/components/Sidebar';

export default async function Home({ searchParams }) {
  const page = Math.min(1000, Math.max(1, parseInt((await searchParams).page, 10) || 1));
  const [{ posts, hasMore }, habits, tags] = await Promise.all([listPosts({ page }), getHabits(), topTags()]);
  const featured = page === 1 ? posts[0] : null;
  const rest = featured ? posts.slice(1) : posts;
  const start = (page - 1) * PAGE_SIZE + (featured ? 2 : 1);
  return (
    <div className="home">
      <h1 className="sr-only">{SITE_NAME}: {SITE_DESCRIPTION}</h1>
      <div className="feed">
        {featured && <FeaturedPost post={featured} n={1} />}
        {!posts.length && <p className="card">No entries yet. Press “New Entry” to write one.</p>}
        {rest.length > 0 && (
          <>
            <h2 className="rule">Latest Entries</h2>
            <PostList posts={rest} start={start} />
          </>
        )}
        <Pager base="/" page={page} hasMore={hasMore} />
      </div>
      <aside>
        <StatsCard latest={habits.latest} streak={habits.streak} />
        <TopicsCard tags={tags} />
      </aside>
    </div>
  );
}
