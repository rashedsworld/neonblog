import { SITE_NAME } from '@/lib/config';
import { dayKey, timeAgo } from '@/lib/util';

export function StatusBar({ ok, synced, vibe }) {
  const [y, m, d] = dayKey().split('-');
  const items = [
    `SYS: ${ok ? 'OPTIMAL' : 'DEGRADED'}`,
    synced && `SYNCED ${timeAgo(synced)}`,
    vibe && `CURRENT VIBE: ${vibe}`,
    `${d}.${m}.${y}`,
    `${SITE_NAME.replace(/\s/g, '')} BLOG ARCHIVE`,
  ].filter(Boolean);
  return <div className="status">{items.join('  //  ').toUpperCase()}</div>;
}
