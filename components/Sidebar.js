import Link from 'next/link';
import { STREAK_GOAL } from '@/lib/config';
import { dayKey, formatDate, hashTag } from '@/lib/util';
import { Clock, Drop, Shoe } from './Icons';

export function StatsCard({ latest, streak }) {
  const circle = 2 * Math.PI * 52;
  const filled = Math.min(1, streak / STREAK_GOAL) * circle;
  const stats = [
    ['water', <Drop key="i" />, 'Water', latest ? `${latest.water}%` : '—'],
    ['focus', <Clock key="i" />, 'Focus', latest ? `${latest.focus} hrs` : '—'],
    ['steps', <Shoe key="i" />, 'Steps', latest ? latest.steps.toLocaleString('en-US') : '—'],
  ];
  return (
    <section className="card panel">
      <h2><Link href="/habits">Daily Stats &amp; Habits</Link></h2>
      <div className="stats">
        <ul>
          {stats.map(([key, icon, label, value]) => (
            <li key={key}><span className={`badge ${key}`}>{icon}</span>{label}: {value}</li>
          ))}
        </ul>
        <div className="ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs><linearGradient id="ring" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#22d3ee" /><stop offset="1" stopColor="#d946ef" /></linearGradient></defs>
            <circle cx="60" cy="60" r="52" className="track" />
            {streak > 0 && <circle cx="60" cy="60" r="52" stroke="url(#ring)" strokeDasharray={`${filled} ${circle}`} transform="rotate(-90 60 60)" />}
          </svg>
          <p><span>Habit Streak:</span><strong>{streak} {streak === 1 ? 'Day' : 'Days'}</strong></p>
        </div>
      </div>
      {latest && latest._id !== dayKey() && <p className="meta">Last logged {formatDate(`${latest._id}T12:00:00Z`)}</p>}
    </section>
  );
}

export function TopicsCard({ tags }) {
  return (
    <section className="card panel">
      <h2>Topics</h2>
      {tags.length ? (
        <p className="chips">{tags.map((t) => <Link key={t} href={`/tags/${encodeURIComponent(t)}`}>{hashTag(t)}</Link>)}</p>
      ) : <p className="meta">Add tags to your posts and they will show here.</p>}
    </section>
  );
}
