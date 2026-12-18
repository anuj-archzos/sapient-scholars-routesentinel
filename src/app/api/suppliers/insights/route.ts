export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requirePermission } from '@/lib/apiAuth';
import { loadInsights } from '@/lib/supplierData';

export async function GET() {
  const auth = await requirePermission('view_suppliers');
  if (auth.error) return auth.error;
  try {
    const db = await getDb();
    return NextResponse.json(await loadInsights(db));
  } catch (e) {
    console.error('[suppliers/insights GET]', e);
    return NextResponse.json({ error: 'Failed to load procurement insights' }, { status: 500 });
  }
}
