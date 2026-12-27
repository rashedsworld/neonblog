import Link from 'next/link';
import { SITE_NAME } from '@/lib/config';
import { Bell, Plus, Pulse, User } from './Icons';
import { NavLinks } from './NavLinks';
import { SiteControls } from './SiteControls';

export function Header({ admin, pending }) {
  return (
    <header className="nav">
      <Link href="/" className="logo"><Pulse /><span>{SITE_NAME}</span></Link>
      <NavLinks />
      <div className="actions">
        <Link href="/admin/posts/new" className="new-entry"><Plus />New Entry</Link>
        <Link href="/admin" className="avatar" aria-label={admin ? 'Dashboard (signed in)' : 'Admin sign in'}>
          <User />{admin && <span className="dot" />}
        </Link>
        {admin ? (
          <Link href="/admin" className="bell" aria-label={`${pending} comments waiting for review`}>
            <Bell />{pending > 0 && <span className="count">{pending}</span>}
          </Link>
        ) : (
          <a href="#subscribe" className="bell" aria-label="Subscribe for updates"><Bell /></a>
        )}
        <SiteControls />
      </div>
    </header>
  );
}
