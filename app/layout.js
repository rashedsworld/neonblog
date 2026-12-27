import Link from 'next/link';
import './globals.css';
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from '@/lib/config';
import { MotionToggle } from '@/components/SiteControls';
import { Header } from '@/components/Header';
import { StatusBar } from '@/components/StatusBar';
import { isAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { lastPublishedChange } from '@/lib/posts';
import { SubscribeForm } from '@/components/Forms';

export const dynamic = 'force-dynamic';

export function generateMetadata() {
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
    description: SITE_DESCRIPTION,
    alternates: { types: { 'application/rss+xml': '/rss.xml' } },
  };
}

// Applies the saved theme before the page paints.
const themeScript = `try{var t=localStorage.getItem('theme');var m=localStorage.getItem('motion');
document.documentElement.dataset.theme=t||'dark';
if(m==='off')document.documentElement.dataset.motion='off'}catch(e){}`;

// Header and status-bar details. The page still renders if the database is down.
async function shellData() {
  const admin = await isAdmin().catch(() => false);
  try {
    const db = await getDb();
    const [pending, changed, habit] = await Promise.all([
      admin ? db.collection('comments').countDocuments({ status: 'pending' }) : 0,
      lastPublishedChange(),
      db.collection('habits').findOne({}, { sort: { _id: -1 } }),
    ]);
    const synced = [changed, habit?.updatedAt].filter(Boolean).sort((a, b) => b - a)[0];
    return { admin, pending, synced, vibe: habit?.vibe, ok: true };
  } catch {
    return { admin, pending: 0, ok: false };
  }
}

export default async function RootLayout({ children }) {
  const { admin, pending, ...status } = await shellData();
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header admin={admin} pending={pending} />
        <main id="main">{children}</main>
        <footer>
          <section className="subscribe" id="subscribe">
            <h2>Stay in the loop</h2>
            <SubscribeForm />
          </section>
          <p className="row"><Link href="/saved">Saved posts</Link><a href="/rss.xml">RSS</a><Link href="/admin">Admin</Link><MotionToggle /></p>
        </footer>
        <StatusBar {...status} />
      </body>
    </html>
  );
}
