'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export function SavedList() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem('saved') || '[]')); } catch { setItems([]); }
  }, []);
  if (!items) return <p>Loading…</p>;
  if (!items.length) return <p>Nothing saved yet. Use the Save button on any post.</p>;
  return <ul>{items.map((p) => <li key={p.slug}><Link href={`/posts/${p.slug}`}>{p.title}</Link></li>)}</ul>;
}
