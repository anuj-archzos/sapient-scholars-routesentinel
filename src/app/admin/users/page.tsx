import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getSession } from '@/lib/auth';
import { can } from '@/lib/permissions';
import UserManagerClient from './UserManagerClient';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'User Management — The Schrute Logistics',
};

export default async function UsersPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  if (!can(session.role, 'view_users')) redirect('/');

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--qp-paper, #FBF8F2)',
      fontFamily: 'var(--font-geist-sans, system-ui, sans-serif)',
    }}>
      <header style={{
        background: 'var(--qp-green-dark, #3F5A40)',
        color: '#fff',
        padding: '0.85rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
      }}>
        <Link href="/" style={{ color: 'rgba(255,255,255,0.75)', textDecoration: 'none', fontSize: '0.82rem' }}>
          ← Operations Centre
        </Link>
        <span style={{ color: 'rgba(255,255,255,0.3)' }}>|</span>
        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>User Management</span>
        <span style={{ marginLeft: 'auto', fontSize: '0.78rem', opacity: 0.6 }}>
          Signed in as {session.name}
        </span>
      </header>

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--qp-charcoal, #3D3530)', margin: 0 }}>
            Quillmont Personnel
          </h1>
          <p style={{ color: '#888', fontSize: '0.84rem', marginTop: '0.3rem' }}>
            {can(session.role, 'manage_users')
              ? 'Manage user roles and access — only super admins can modify accounts.'
              : 'Read-only view of active accounts.'}
          </p>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid var(--qp-beige, #E8DDD0)',
          borderRadius: '10px',
          overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(61,53,48,0.06)',
        }}>
          <UserManagerClient
            currentUserId={session.id}
            canManage={can(session.role, 'manage_users')}
          />
        </div>
      </main>
    </div>
  );
}
