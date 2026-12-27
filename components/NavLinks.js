'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search } from './Icons';

const links = [
  ['/', 'Daily Logs'],
  ['/tags/life-tech', 'Life & Tech'],
  ['/habits', 'Habit Tracker'],
  ['/tags/reflections', 'Reflections'],
  ['/search', 'Search'],
];

export function NavLinks() {
  const path = usePathname();
  return (
    <nav className="menu" aria-label="Main">
      {links.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>
          {href === '/search' && <Search />}{label}
        </Link>
      ))}
    </nav>
  );
}
