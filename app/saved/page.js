import { SavedList } from '@/components/SavedList';
export const metadata = { title: 'Saved posts', robots: { index: false } };
export default function Saved() {
  return (<><h1>Saved posts</h1><p className="muted">Stored in this browser only.</p><SavedList /></>);
}
