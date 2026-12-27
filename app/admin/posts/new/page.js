import { requireAdmin } from '@/lib/auth';
import { toEditor } from '@/lib/blank';
import { Editor } from '@/components/Editor';

export const metadata = { title: 'New post', robots: { index: false } };

export default async function NewPost() {
  await requireAdmin();
  return (<><h1>New post</h1><Editor post={toEditor()} /></>);
}
