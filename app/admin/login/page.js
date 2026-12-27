import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import { LoginForm } from '@/components/Forms';

export const metadata = { title: 'Sign in', robots: { index: false } };

export default async function Login() {
  if (await isAdmin()) redirect('/admin');
  return (<><h1>Admin sign in</h1><LoginForm /></>);
}
