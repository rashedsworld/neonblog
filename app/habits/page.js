import { isAdmin } from '@/lib/auth';
import { getHabits } from '@/lib/habits';
import { dayKey, formatDate } from '@/lib/util';
import { HabitForm } from '@/components/HabitForm';
import { StatsCard } from '@/components/Sidebar';

export const metadata = { title: 'Habit Tracker' };

export default async function Habits() {
  const [admin, { rows, latest, streak }] = await Promise.all([isAdmin(), getHabits()]);
  const plain = rows.map(({ _id, water, focus, steps, vibe }) => ({ day: _id, water, focus, steps, vibe: vibe || '' }));
  return (
    <div className="narrow">
      <h1>Habit Tracker</h1>
      <StatsCard latest={latest} streak={streak} />
      {admin && <HabitForm today={dayKey()} rows={plain} />}
      <h2>History</h2>
      {!rows.length ? <p>No days logged yet.{!admin && ' Sign in to add one.'}</p> : (
        <div className="card table">
          <table>
            <thead><tr><th>Date</th><th>Water</th><th>Focus</th><th>Steps</th></tr></thead>
            <tbody>
              {plain.slice(0, 30).map((r) => (
                <tr key={r.day}><td>{formatDate(`${r.day}T12:00:00Z`)}</td><td>{r.water}%</td><td>{r.focus} hrs</td><td>{r.steps.toLocaleString('en-US')}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
