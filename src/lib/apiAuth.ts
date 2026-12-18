import { NextResponse } from 'next/server';
import { getSession, type SessionUser } from './auth';
import { can, type Permission } from './permissions';

/**
 * Route-handler guard. Returns either the session user or a ready-made JSON
 * error response (401 unauthenticated / 403 forbidden).
 */
export async function requirePermission(
  permission: Permission,
): Promise<{ user: SessionUser; error: null } | { user: null; error: NextResponse }> {
  const user = await getSession();
  if (!user) {
    return { user: null, error: NextResponse.json({ error: 'Authentication required' }, { status: 401 }) };
  }
  if (!can(user.role, permission)) {
    return { user: null, error: NextResponse.json({ error: `Forbidden: your role (${user.role}) lacks '${permission}'` }, { status: 403 }) };
  }
  return { user, error: null };
}
