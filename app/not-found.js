import Link from 'next/link';
export default function NotFound() {
  return (<><h1 className="glow">404</h1><p>That page drifted out of orbit.</p><p><Link href="/search">Search posts</Link> or <Link href="/">go home</Link>.</p></>);
}
