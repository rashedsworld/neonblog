import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from './session.js';

export async function isAdmin() {
  const token = (await cookies()).get('session')?.value;
  return token ? verifyToken(token) : false;
}
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}
