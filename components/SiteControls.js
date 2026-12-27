'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

function save(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

export function SiteControls() {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const box = document.getElementById('q');
        if (box) box.focus();
        else router.push('/search');
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [router]);

  function toggleTheme() {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    save('theme', root.dataset.theme);
  }
  function toggleMotion() {
    const root = document.documentElement;
    root.dataset.motion = root.dataset.motion === 'off' ? 'on' : 'off';
    save('motion', root.dataset.motion);
  }
  return (
    <>
      <button type="button" className="ghost" onClick={toggleTheme}>Theme</button>
      <button type="button" className="ghost" onClick={toggleMotion}>Motion</button>
    </>
  );
}
