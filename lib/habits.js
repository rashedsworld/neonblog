import { getDb } from './db.js';
import { dayKey, previousDay } from './util.js';

// Days logged in a row, ending today (or yesterday if today isn't logged yet).
export function countStreak(days, today = dayKey()) {
  const logged = new Set(days);
  let day = logged.has(today) ? today : previousDay(today);
  let count = 0;
  while (logged.has(day)) {
    count += 1;
    day = previousDay(day);
  }
  return count;
}

export async function getHabits() {
  const db = await getDb();
  const rows = await db.collection('habits').find({}).sort({ _id: -1 }).limit(1000).toArray();
  return { rows, latest: rows[0] || null, streak: countStreak(rows.map((r) => r._id)) };
}
