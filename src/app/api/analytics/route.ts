export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { can } from '@/lib/permissions';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    if (!can(session.role, 'view_analytics')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const db = await getDb();

    const statusBreakdown = await db.query(`
      SELECT status, COUNT(*) ::int AS count
      FROM shipments
      GROUP BY status
      ORDER BY count DESC
    `);

    const priorityBreakdown = await db.query(`
      SELECT priority, COUNT(*) ::int AS count
      FROM shipments
      GROUP BY priority
      ORDER BY count DESC
    `);

    const deliveryRate = await db.queryOne(`
      SELECT
        COUNT(*) ::int AS total,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) ::int AS delivered,
        SUM(CASE WHEN status = 'delayed' THEN 1 ELSE 0 END) ::int AS delayed
      FROM shipments
    `);

    const topRoutes = await db.query(`
      SELECT origin, destination, COUNT(*) ::int AS count
      FROM shipments
      GROUP BY origin, destination
      ORDER BY count DESC
      LIMIT 5
    `);

    return NextResponse.json({
      statusBreakdown,
      priorityBreakdown,
      deliveryRate,
      topRoutes,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 });
  }
}
