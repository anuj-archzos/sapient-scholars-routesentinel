import { cookies } from 'next/headers';
import { createHash } from 'crypto';
import DevUltraLogin from './DevUltraLogin';
import DevUltraClient from './DevUltraClient';

export const dynamic = 'force-dynamic';

function computeExpectedHash(): string {
  const password = process.env.DEV_ULTRA_PASSWORD ?? 'DevUltra2026!';
  return createHash('sha256').update(password).digest('hex');
}

export default async function DevUltraPage() {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('dev_ultra_auth')?.value;
  const expectedHash = computeExpectedHash();

  if (authCookie !== expectedHash) {
    return <DevUltraLogin />;
  }

  return <DevUltraClient />;
}
