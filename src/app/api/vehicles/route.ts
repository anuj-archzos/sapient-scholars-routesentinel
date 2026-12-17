export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();
    const vehicles = await db.query('SELECT * FROM vehicles ORDER BY name');
    return NextResponse.json(vehicles);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to fetch vehicles' }, { status: 500 });
  }
}
