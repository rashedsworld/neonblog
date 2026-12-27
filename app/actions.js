'use server';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { allow } from '@/lib/limit';
import { requireAdmin } from '@/lib/auth';
import { getPost, toId } from '@/lib/posts';
import { createToken, sameText, SESSION_SECONDS } from '@/lib/session';
import { dayKey, isEmail, parseTags, readingTime, slugify } from '@/lib/util';

const text = (form, name, max) => String(form.get(name) || '').trim().slice(0, max);
const cookieOptions = (maxAge) => ({
  httpOnly: true, sameSite: 'lax', path: '/', maxAge, secure: process.env.NODE_ENV === 'production',
});

/* ---------- readers ---------- */

export async function addComment(_state, form) {
  if (form.get('website')) return { message: 'Thanks!' }; // hidden field only bots fill in
  const name = text(form, 'name', 60);
  const body = text(form, 'body', 2000);
  if (!name || !body) return { error: 'Please add your name and a comment.' };
  const post = await getPost(text(form, 'slug', 100));
  if (!post) return { error: 'This post is not available.' };
  if (!(await allow('comment', 5, 600))) return { error: 'Too many comments. Try again in a few minutes.' };
  const db = await getDb();
  let parentId = toId(form.get('parentId'));
  if (parentId) {
    const parent = await db.collection('comments').findOne({ _id: parentId, postId: post._id, parentId: null });
    if (!parent) parentId = null;
  }
  await db.collection('comments').insertOne({
    postId: post._id, parentId, name, body, status: 'pending', createdAt: new Date(),
  });
  return { message: 'Thanks! Your comment will appear after review.' };
}

export async function subscribe(_state, form) {
  if (form.get('website')) return { message: 'Thanks!' };
  const email = text(form, 'email', 254).toLowerCase();
  if (!isEmail(email)) return { error: 'Please enter a valid email address.' };
  if (!(await allow('subscribe', 5, 600))) return { error: 'Please try again later.' };
  const db = await getDb();
  await db.collection('subscribers').updateOne(
    { email }, { $setOnInsert: { email, createdAt: new Date() } }, { upsert: true });
  return { message: 'You are on the list.' };
}

export async function likePost(slug) {
  const post = await getPost(String(slug));
  if (!post || !(await allow('like', 30, 600))) return null;
  const jar = await cookies();
  let visitor = jar.get('vid')?.value;
  if (!visitor) {
    visitor = randomUUID();
    jar.set('vid', visitor, cookieOptions(60 * 60 * 24 * 365));
  }
  const db = await getDb();
  const result = await db.collection('likes').updateOne(
    { postId: post._id, visitor }, { $setOnInsert: { createdAt: new Date() } }, { upsert: true });
  if (result.upsertedCount) await db.collection('posts').updateOne({ _id: post._id }, { $inc: { likes: 1 } });
  return (post.likes || 0) + (result.upsertedCount ? 1 : 0);
}

export async function recordView(slug) {
  const post = await getPost(String(slug));
  if (!post || !(await allow(`view:${post._id}`, 1, 3600))) return;
  const db = await getDb();
  const day = new Date().toISOString().slice(0, 10);
  await Promise.all([
    db.collection('posts').updateOne({ _id: post._id }, { $inc: { views: 1 } }),
    db.collection('views').updateOne({ postId: post._id, day }, { $inc: { count: 1 } }, { upsert: true }),
  ]);
}

/* ---------- admin ---------- */

export async function login(_state, form) {
  const email = text(form, 'email', 254).toLowerCase();
  const password = String(form.get('password') || '');
  if (!(await allow('login', 8, 900))) return { error: 'Too many attempts. Wait 15 minutes.' };
  const wantEmail = (process.env.ADMIN_EMAIL || '').toLowerCase();
  const wantPassword = process.env.ADMIN_PASSWORD || '';
  if (!wantEmail || wantPassword.length < 12) {
    return { error: 'Set ADMIN_EMAIL and an ADMIN_PASSWORD of 12+ characters first.' };
  }
  const emailOk = sameText(email, wantEmail);
  const passwordOk = sameText(password, wantPassword);
  if (!emailOk || !passwordOk) return { error: 'Wrong email or password.' };
  (await cookies()).set('session', createToken(), cookieOptions(SESSION_SECONDS));
  redirect('/admin');
}

export async function logout() {
  (await cookies()).delete('session');
  redirect('/');
}

export async function savePost(_state, form) {
  await requireAdmin();
  const db = await getDb();
  const id = toId(form.get('id'));
  const title = text(form, 'title', 150);
  const body = String(form.get('body') || '').slice(0, 200000);
  const slug = slugify(text(form, 'slug', 100) || title);
  const cover = text(form, 'cover', 500);
  const coverAlt = text(form, 'coverAlt', 200);
  if (!title || !body.trim() || !slug) return { error: 'Title and body are required.' };
  if (cover && !/^https:\/\//i.test(cover)) return { error: 'The cover image must be an https:// address.' };
  if (cover && !coverAlt) return { error: 'Describe the cover image (alt text).' };

  const old = id ? await db.collection('posts').findOne({ _id: id }) : null;
  if (id && !old) return { error: 'Post not found.' };
  const status = form.get('status') === 'published' ? 'published' : 'draft';
  const rawDate = text(form, 'publishedAt', 20);
  let publishedAt = rawDate ? new Date(`${rawDate}:00Z`) : old?.publishedAt || null;
  if (publishedAt && Number.isNaN(publishedAt.getTime())) return { error: 'The publish date is not valid.' };
  if (status === 'published' && !publishedAt) publishedAt = new Date();

  const post = {
    title, slug, body, cover, coverAlt, status, publishedAt,
    excerpt: text(form, 'excerpt', 300),
    seoTitle: text(form, 'seoTitle', 70),
    seoDescription: text(form, 'seoDescription', 160),
    tags: parseTags(form.get('tags') || ''),
    minutes: readingTime(body),
    updatedAt: new Date(),
  };
  try {
    if (old) {
      await db.collection('revisions').insertOne({
        postId: old._id, title: old.title, body: old.body, createdAt: new Date(),
      });
      const oldSlugs = [...new Set([...(old.oldSlugs || []), old.slug])].filter((s) => s !== slug);
      await db.collection('posts').updateOne({ _id: id }, { $set: { ...post, oldSlugs } });
    } else {
      await db.collection('posts').insertOne({
        ...post, oldSlugs: [], likes: 0, views: 0, deletedAt: null, createdAt: new Date(),
      });
    }
  } catch (error) {
    if (error.code === 11000) return { error: 'Another post already uses this URL slug.' };
    throw error;
  }
  revalidatePath('/', 'layout');
  redirect('/admin');
}

export async function setTrashed(form) {
  await requireAdmin();
  const id = toId(form.get('id'));
  if (id) {
    const db = await getDb();
    await db.collection('posts').updateOne(
      { _id: id }, { $set: { deletedAt: form.get('trash') === '1' ? new Date() : null } });
  }
  revalidatePath('/', 'layout');
}

export async function moderate(form) {
  await requireAdmin();
  const id = toId(form.get('id'));
  const status = String(form.get('status'));
  if (id && ['approved', 'spam'].includes(status)) {
    const db = await getDb();
    await db.collection('comments').updateOne({ _id: id }, { $set: { status } });
  }
  revalidatePath('/', 'layout');
}

export async function saveHabit(_state, form) {
  await requireAdmin();
  const day = text(form, 'day', 10);
  const parsed = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day || day > dayKey()) {
    return { error: 'Choose today or an earlier date.' };
  }
  const limits = { water: 100, focus: 24, steps: 200000 };
  const values = {};
  for (const [name, max] of Object.entries(limits)) {
    const raw = text(form, name, 10);
    const n = Number(raw);
    if (!raw || !Number.isFinite(n) || n < 0 || n > max) return { error: `Enter ${name} between 0 and ${max}.` };
    values[name] = name === 'focus' ? Math.round(n * 10) / 10 : Math.round(n);
  }
  const db = await getDb();
  await db.collection('habits').updateOne(
    { _id: day }, { $set: { ...values, vibe: text(form, 'vibe', 24), updatedAt: new Date() } }, { upsert: true });
  revalidatePath('/', 'layout');
  return { message: `Saved ${day}.` };
}
