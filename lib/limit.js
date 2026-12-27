import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { getDb } from './db.js';

// Returns false once one visitor passes `max` tries inside the time window.
export async function allow(action, max, windowSeconds) {
  const h = await headers();
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  const slot = Math.floor(Date.now() / (windowSeconds * 1000));
  const key = createHash('sha256')
    .update(`${process.env.SESSION_SECRET}|${action}|${ip}|${slot}`).digest('hex');
  const db = await getDb();
  const row = await db.collection('limits').findOneAndUpdate(
    { _id: key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((slot + 1) * windowSeconds * 1000) } },
    { upsert: true, returnDocument: 'after' },
  );
  return row.count <= max;
}
