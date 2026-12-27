import { getDb } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    await (await getDb()).command({ ping: 1 });
    return Response.json({ database: 'ok' });
  } catch (error) {
    console.error(error);
    return Response.json({ database: 'unreachable' }, { status: 503 });
  }
}
