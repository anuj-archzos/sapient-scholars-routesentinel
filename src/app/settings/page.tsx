import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import SettingsClient from './SettingsClient';

export const metadata = {
  title: 'Settings — The Schrute Logistics',
};

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  return <SettingsClient />;
}
