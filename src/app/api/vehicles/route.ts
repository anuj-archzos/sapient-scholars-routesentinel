import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const vehicles = db.prepare('SELECT * FROM vehicles ORDER BY name').all();
    return NextResponse.json(vehicles);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch vehicles' }, { status: 500 });
  }
}
