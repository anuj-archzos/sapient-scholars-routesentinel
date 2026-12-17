export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { can } from '@/lib/permissions';
import { getDb } from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Auth required' }, { status: 401 });
  if (!can(session.role, 'view_users')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const db = await getDb();
  const users = await db.query(
    'SELECT id, email, name, role, is_active, created_at, last_login FROM users ORDER BY created_at'
  );
  return NextResponse.json(users);
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Auth required' }, { status: 401 });
  if (!can(session.role, 'manage_users')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json() as { userId?: string; role?: string; is_active?: boolean };
  const { userId, role, is_active } = body;
  if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

  if (userId === session.id && role && role !== 'super_admin') {
    return NextResponse.json({ error: 'Cannot change your own role away from super_admin' }, { status: 400 });
  }

  const db = await getDb();
  if (role) await db.execute('UPDATE users SET role = $1 WHERE id = $2', [role, userId]);
  if (is_active !== undefined) {
    await db.execute('UPDATE users SET is_active = $1 WHERE id = $2', [is_active ? 1 : 0, userId]);
  }
  return NextResponse.json({ ok: true });
}
