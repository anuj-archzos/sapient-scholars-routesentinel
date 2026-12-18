export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requirePermission } from '@/lib/apiAuth';
import { loadSupplierDetail } from '@/lib/supplierData';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requirePermission('view_suppliers');
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    const db = await getDb();
    const detail = await loadSupplierDetail(db, id);
    if (!detail) return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    return NextResponse.json(detail);
  } catch (e) {
    console.error('[suppliers/:id GET]', e);
    return NextResponse.json({ error: 'Failed to load supplier' }, { status: 500 });
  }
}
