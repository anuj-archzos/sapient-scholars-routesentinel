import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== 'object' ||
    !('password' in body) ||
    typeof (body as Record<string, unknown>).password !== 'string'
  ) {
    return NextResponse.json({ ok: false, error: 'Missing password field' }, { status: 400 });
  }

  const password = (body as { password: string }).password;
  const correctPassword = process.env.DEV_ULTRA_PASSWORD ?? 'DevUltra2026!';

  if (password !== correctPassword) {
    return NextResponse.json({ ok: false, error: 'Invalid password' }, { status: 401 });
  }

  const hash = createHash('sha256').update(correctPassword).digest('hex');
  const response = NextResponse.json({ ok: true });
  response.cookies.set('dev_ultra_auth', hash, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24,
    sameSite: 'lax',
  });
  return response;
}
