import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { toId } from '@/lib/posts';
import { toEditor } from '@/lib/blank';
import { Editor } from '@/components/Editor';

export const metadata = { title: 'Edit post', robots: { index: false } };

export default async function EditPost({ params, searchParams }) {
  await requireAdmin();
  const id = toId((await params).id);
  const db = await getDb();
  const post = id && (await db.collection('posts').findOne({ _id: id }));
  if (!post) notFound();
  const revisions = await db.collection('revisions').find({ postId: id }).sort({ createdAt: -1 }).limit(10).toArray();
  const wanted = String((await searchParams).rev || '');
  const revision = revisions.find((r) => String(r._id) === wanted);
  const values = toEditor(revision ? { ...post, title: revision.title, body: revision.body } : post);
  return (
    <>
      <h1>Edit post</h1>
      {revision && <p className="card">Showing an earlier version. Press Save to restore it.</p>}
      <Editor key={wanted} post={values} />
      {revisions.length > 0 && (
        <>
          <h2>Version history</h2>
          <ul>{revisions.map((r) => (
            <li key={String(r._id)}><Link href={`/admin/posts/${id}?rev=${r._id}`}>{r.createdAt.toISOString().slice(0, 16).replace('T', ' ')} UTC</Link></li>
          ))}</ul>
        </>
      )}
    </>
  );
}
