'use client';
import { startTransition, useActionState, useState } from 'react';
import { saveHabit } from '@/app/actions';

export function HabitForm({ today, rows }) {
  const [state, action, pending] = useActionState(saveHabit, null);
  const blank = { water: '', focus: '', steps: '', vibe: '' };
  const forDay = (day) => {
    const row = rows.find((r) => r.day === day);
    return { day, ...blank, ...row };
  };
  const [values, setValues] = useState(() => forDay(today));
  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });
  return (
    <form
      className="card habit-form"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <label>Date<input type="date" name="day" required max={today} value={values.day} onChange={(e) => setValues(forDay(e.target.value))} /></label>
      <label>Water (% of goal)<input type="number" min="0" max="100" required {...bind('water')} /></label>
      <label>Focus (hours)<input type="number" min="0" max="24" step="0.1" required {...bind('focus')} /></label>
      <label>Steps<input type="number" min="0" max="200000" required {...bind('steps')} /></label>
      <label>Current vibe<input maxLength={24} placeholder="Focus" {...bind('vibe')} /></label>
      <button disabled={pending}>{pending ? 'Saving…' : 'Save day'}</button>
      <p role="status" className={state?.error ? 'error' : 'ok'}>{state?.error || state?.message || ''}</p>
    </form>
  );
}
