import { MongoClient } from 'mongodb';

// Reuse one connection between requests on the same serverless instance.
const cache = globalThis.__neonDb || (globalThis.__neonDb = {});

export async function getDb() {
  if (!cache.promise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not set');
    cache.promise = connect(uri).catch((error) => {
      cache.promise = null;
      throw error;
    });
  }
  return cache.promise;
}

async function connect(uri) {
  const client = new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || 'neonblog');
  await Promise.all([
    db.collection('posts').createIndex({ slug: 1 }, { unique: true }),
    db.collection('posts').createIndex({ status: 1, deletedAt: 1, publishedAt: -1 }),
    db.collection('posts').createIndex({ tags: 1 }),
    db.collection('posts').createIndex({ oldSlugs: 1 }),
    db.collection('posts').createIndex(
      { title: 'text', tags: 'text', excerpt: 'text', body: 'text' },
      { weights: { title: 10, tags: 5, excerpt: 3, body: 1 }, name: 'post_search' },
    ),
    db.collection('revisions').createIndex({ postId: 1, createdAt: -1 }),
    db.collection('comments').createIndex({ postId: 1, status: 1, createdAt: 1 }),
    db.collection('subscribers').createIndex({ email: 1 }, { unique: true }),
    db.collection('likes').createIndex({ postId: 1, visitor: 1 }, { unique: true }),
    db.collection('views').createIndex({ postId: 1, day: 1 }, { unique: true }),
    db.collection('limits').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
  return db;
}
