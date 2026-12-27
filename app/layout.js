import Link from 'next/link';
import './globals.css';
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from '@/lib/config';
import { SiteControls } from '@/components/SiteControls';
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
document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
if(m==='off')document.documentElement.dataset.motion='off'}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="nav">
          <Link href="/" className="logo">{SITE_NAME}</Link>
          <nav aria-label="Main">
            <Link href="/search">Search</Link>
            <Link href="/saved">Saved</Link>
            <SiteControls />
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer>
          <section className="card">
            <h2>Stay in the loop</h2>
            <SubscribeForm />
          </section>
          <p><a href="/rss.xml">RSS</a> · <Link href="/admin">Admin</Link></p>
        </footer>
      </body>
    </html>
  );
}
