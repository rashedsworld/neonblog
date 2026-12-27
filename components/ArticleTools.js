'use client';
import { useEffect, useState } from 'react';
import { likePost, recordView } from '@/app/actions';

function readSaved() {
  try { return JSON.parse(localStorage.getItem('saved') || '[]'); } catch { return []; }
}

export function ArticleTools({ slug, title, likes }) {
  const [count, setCount] = useState(likes);
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setSaved(readSaved().some((p) => p.slug === slug));
    recordView(slug).catch(() => {});
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setProgress(max > 0 ? Math.min(100, (scrollY / max) * 100) : 0);
    };
    const onCopy = async (e) => {
      if (!e.target.matches('.copy')) return;
      try {
        await navigator.clipboard.writeText(e.target.parentElement.querySelector('code').innerText);
        e.target.textContent = 'Copied';
      } catch {}
    };
    document.querySelectorAll('.prose pre').forEach((pre) => {
      if (pre.querySelector('.copy')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'copy';
      button.textContent = 'Copy';
      pre.append(button);
    });
    addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onCopy);
    return () => {
      removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onCopy);
    };
  }, [slug]);

  async function like() {
    const next = await likePost(slug).catch(() => null);
    if (next !== null) setCount(next);
  }
  function toggleSaved() {
    const others = readSaved().filter((p) => p.slug !== slug);
    try {
      localStorage.setItem('saved', JSON.stringify(saved ? others : [{ slug, title }, ...others]));
      setSaved(!saved);
    } catch {
      setNote('Saving is blocked in this browser.');
    }
  }
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setNote('Link copied');
      }
    } catch {}
  }
  return (
    <div className="row tools">
      <div className="progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      <button type="button" onClick={like}>♥ Like ({count})</button>
      <button type="button" className="ghost" aria-pressed={saved} onClick={toggleSaved}>{saved ? 'Saved' : 'Save'}</button>
      <button type="button" className="ghost" onClick={share}>Share</button>
      <span role="status">{note}</span>
    </div>
  );
}
