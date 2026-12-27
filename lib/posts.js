import { ObjectId } from 'mongodb';
import { getDb } from './db.js';
import { PAGE_SIZE } from './config.js';

// Drafts, trashed and future-dated (scheduled) posts stay private.
const live = () => ({ status: 'published', deletedAt: null, publishedAt: { $lte: new Date() } });
const card = { body: 0, oldSlugs: 0 };

export const toId = (value) => (/^[a-f0-9]{24}$/i.test(String(value)) ? new ObjectId(String(value)) : null);

export async function listPosts({ page = 1, tag } = {}) {
  const db = await getDb();
  const filter = { ...live(), ...(tag ? { tags: tag } : {}) };
  const rows = await db.collection('posts').find(filter, { projection: card })
    .sort({ publishedAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE + 1).toArray();
  return { posts: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
}
export async function searchPosts(q) {
  const db = await getDb();
  return db.collection('posts')
    .find({ ...live(), $text: { $search: q } }, { projection: { ...card, score: { $meta: 'textScore' } } })
    .sort({ score: { $meta: 'textScore' } }).limit(20).toArray();
}
export async function getPost(slug, { includeHidden = false } = {}) {
  const db = await getDb();
  return db.collection('posts').findOne({ slug, ...(includeHidden ? { deletedAt: null } : live()) });
}
export async function findMovedPost(oldSlug) {
  const db = await getDb();
  return db.collection('posts').findOne({ ...live(), oldSlugs: oldSlug }, { projection: { slug: 1 } });
}
export async function relatedPosts(post) {
  const db = await getDb();
  return db.collection('posts')
    .find({ ...live(), _id: { $ne: post._id }, tags: { $in: post.tags } }, { projection: card })
    .sort({ publishedAt: -1 }).limit(3).toArray();
}
export async function allLivePosts(limit = 1000) {
  const db = await getDb();
  return db.collection('posts').find(live(), { projection: card })
    .sort({ publishedAt: -1 }).limit(limit).toArray();
}
export async function approvedComments(postId) {
  const db = await getDb();
  return db.collection('comments').find({ postId, status: 'approved' }).sort({ createdAt: 1 }).limit(500).toArray();
}
export async function topTags(limit = 8) {
  const db = await getDb();
  const rows = await db.collection('posts').aggregate([
    { $match: live() }, { $unwind: '$tags' }, { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } }, { $limit: limit },
  ]).toArray();
  return rows.map((r) => r._id);
}
export async function lastPublishedChange() {
  const db = await getDb();
  const post = await db.collection('posts').findOne(live(), { projection: { updatedAt: 1 }, sort: { updatedAt: -1 } });
  return post?.updatedAt || null;
}
