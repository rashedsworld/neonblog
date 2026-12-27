import { searchPosts } from '@/lib/posts';
import { PostList } from '@/components/PostList';

export const metadata = { title: 'Search', robots: { index: false } };

export default async function Search({ searchParams }) {
  const q = String((await searchParams).q || '').trim().slice(0, 100);
  const posts = q ? await searchPosts(q) : [];
  return (
    <>
      <h1>Search</h1>
      <form className="row" role="search">
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Search posts (Ctrl/⌘ + K)" aria-label="Search posts" />
        <button>Search</button>
      </form>
      {q && !posts.length && <p>No results for “{q}”. Try a different or shorter word.</p>}
      {posts.length > 0 && <PostList posts={posts} />}
    </>
  );
}
