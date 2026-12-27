import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { logout, moderate, setTrashed } from '@/app/actions';
import { formatDate } from '@/lib/util';

export const metadata = { title: 'Admin', robots: { index: false } };

export default async function Admin() {
  await requireAdmin();
  const db = await getDb();
  const [posts, pending, subscribers] = await Promise.all([
    db.collection('posts').find({}, { projection: { body: 0 } }).sort({ updatedAt: -1 }).limit(200).toArray(),
    db.collection('comments').find({ status: 'pending' }).sort({ createdAt: 1 }).limit(50).toArray(),
    db.collection('subscribers').find({}).sort({ createdAt: -1 }).limit(200).toArray(),
  ]);
  const state = (p) => p.deletedAt ? 'trash' : p.status !== 'published' ? 'draft' : p.publishedAt > new Date() ? 'scheduled' : 'live';
  return (
    <>
      <h1>Dashboard</h1>
      <div className="row">
        <Link className="button" href="/admin/posts/new">New post</Link>
        <form action={logout}><button className="ghost">Sign out</button></form>
      </div>
      <h2>Posts</h2>
      {!posts.length && <p>No posts yet.</p>}
      {posts.map((p) => (
        <div key={String(p._id)} className="card row between">
          <div>
            <strong>{p.title}</strong>
            <div className="muted">{state(p)} · {p.views || 0} views · {p.likes || 0} likes</div>
          </div>
          <div className="row">
            {!p.deletedAt && <Link href={`/posts/${encodeURIComponent(p.slug)}`}>View</Link>}
            <Link href={`/admin/posts/${p._id}`}>Edit</Link>
            <form action={setTrashed}>
              <input type="hidden" name="id" value={String(p._id)} />
              <input type="hidden" name="trash" value={p.deletedAt ? '0' : '1'} />
              <button className="ghost">{p.deletedAt ? 'Restore' : 'Trash'}</button>
            </form>
          </div>
        </div>
      ))}
      <h2>Comments to review ({pending.length})</h2>
      {pending.map((c) => (
        <div key={String(c._id)} className="card">
          <p><strong>{c.name}</strong> <span className="muted">{formatDate(c.createdAt)}</span></p>
          <p className="pre">{c.body}</p>
          <form action={moderate} className="row">
            <input type="hidden" name="id" value={String(c._id)} />
            <button name="status" value="approved">Approve</button>
            <button name="status" value="spam" className="ghost">Spam</button>
          </form>
        </div>
      ))}
      <h2>Subscribers (latest {subscribers.length})</h2>
      <ul>{subscribers.map((s) => <li key={s.email}>{s.email}</li>)}</ul>
    </>
  );
}
