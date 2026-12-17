export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { can } from '@/lib/permissions';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    if (!can(session.role, 'view_vehicles')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const db = await getDb();
    const vehicles = await db.query('SELECT * FROM vehicles ORDER BY name');
    return NextResponse.json(vehicles);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to fetch vehicles' }, { status: 500 });
  }
}
