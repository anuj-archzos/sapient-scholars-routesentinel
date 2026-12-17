'use client';

import { useState, useEffect } from 'react';

type UserRole = 'super_admin' | 'admin' | 'dispatch_manager' | 'inventory_manager' | 'viewer' | 'demo';

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  is_active: boolean | number;
  created_at: string;
  last_login: string | null;
}

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  dispatch_manager: 'Dispatch Manager',
  inventory_manager: 'Inventory Manager',
  viewer: 'Viewer',
  demo: 'Demo',
};

const ROLE_COLORS: Record<UserRole, { bg: string; color: string }> = {
  super_admin:       { bg: '#FEE2E2', color: '#991B1B' },
  admin:             { bg: '#FEF3C7', color: '#92400E' },
  dispatch_manager:  { bg: '#DBEAFE', color: '#1E3A8A' },
  inventory_manager: { bg: '#D1FAE5', color: '#065F46' },
  viewer:            { bg: '#F3F4F6', color: '#374151' },
  demo:              { bg: '#EDE9FE', color: '#5B21B6' },
};

const ALL_ROLES: UserRole[] = ['super_admin','admin','dispatch_manager','inventory_manager','viewer','demo'];

export default function UserManagerClient({
  currentUserId,
  canManage,
}: {
  currentUserId: string;
  canManage: boolean;
}) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [pendingChanges, setPendingChanges] = useState<Record<string, { role?: UserRole; is_active?: boolean }>>({});

  useEffect(() => {
    fetch('/api/admin/users')
      .then(r => r.json())
      .then((data: User[]) => { setUsers(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const setPending = (userId: string, key: 'role' | 'is_active', value: UserRole | boolean) => {
    setPendingChanges(prev => ({
      ...prev,
      [userId]: { ...prev[userId], [key]: value },
    }));
  };

  const saveUser = async (userId: string) => {
    const changes = pendingChanges[userId];
    if (!changes) return;
    setSaving(userId);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...changes }),
      });
      if (res.ok) {
        setUsers(prev => prev.map(u =>
          u.id === userId
            ? { ...u, role: (changes.role ?? u.role), is_active: (changes.is_active ?? u.is_active) }
            : u
        ));
        setPendingChanges(prev => { const n = { ...prev }; delete n[userId]; return n; });
      }
    } finally {
      setSaving(null);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: '#888' }}>
        Loading users…
      </div>
    );
  }

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ background: 'var(--qp-beige, #E8DDD0)' }}>
              {['Name', 'Email', 'Role', 'Status', 'Last Login', ...(canManage ? ['Actions'] : [])].map(h => (
                <th key={h} style={{
                  padding: '0.65rem 1rem',
                  textAlign: 'left',
                  fontWeight: 600,
                  fontSize: '0.76rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--qp-charcoal, #3D3530)',
                  whiteSpace: 'nowrap',
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((user, i) => {
              const isSelf = user.id === currentUserId;
              const pending = pendingChanges[user.id];
              const currentRole = (pending?.role ?? user.role) as UserRole;
              const currentActive = pending?.is_active !== undefined ? pending.is_active : Boolean(user.is_active);
              const roleStyle = ROLE_COLORS[currentRole];

              return (
                <tr key={user.id} style={{
                  background: i % 2 === 0 ? '#fff' : 'var(--qp-paper, #FBF8F2)',
                  borderBottom: '1px solid var(--qp-beige, #E8DDD0)',
                }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--qp-charcoal, #3D3530)' }}>
                    {user.name}
                    {isSelf && <span style={{ marginLeft: 6, fontSize: '0.72rem', color: '#888' }}>(you)</span>}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: '#555' }}>{user.email}</td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    {canManage && !isSelf ? (
                      <select
                        value={currentRole}
                        onChange={e => setPending(user.id, 'role', e.target.value as UserRole)}
                        style={{
                          padding: '0.3rem 0.5rem',
                          borderRadius: '5px',
                          border: '1.5px solid var(--qp-beige, #E8DDD0)',
                          fontSize: '0.84rem',
                          background: roleStyle.bg,
                          color: roleStyle.color,
                          fontWeight: 600,
                        }}
                      >
                        {ALL_ROLES.map(r => (
                          <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                        ))}
                      </select>
                    ) : (
                      <span style={{
                        display: 'inline-block',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '12px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        background: roleStyle.bg,
                        color: roleStyle.color,
                      }}>
                        {ROLE_LABELS[currentRole]}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    {canManage && !isSelf ? (
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={currentActive}
                          onChange={e => setPending(user.id, 'is_active', e.target.checked)}
                          style={{ accentColor: 'var(--qp-green, #5E7D5A)', width: 16, height: 16 }}
                        />
                        <span style={{ fontSize: '0.82rem', color: currentActive ? '#065F46' : '#B91C1C', fontWeight: 500 }}>
                          {currentActive ? 'Active' : 'Inactive'}
                        </span>
                      </label>
                    ) : (
                      <span style={{
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        color: currentActive ? '#065F46' : '#B91C1C',
                      }}>
                        {currentActive ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: '#888', fontSize: '0.82rem' }}>
                    {user.last_login
                      ? new Date(user.last_login).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
                      : 'Never'}
                  </td>
                  {canManage && (
                    <td style={{ padding: '0.75rem 1rem' }}>
                      {!isSelf && pending && (
                        <button
                          onClick={() => saveUser(user.id)}
                          disabled={saving === user.id}
                          style={{
                            padding: '0.35rem 0.9rem',
                            background: saving === user.id ? '#94A98E' : 'var(--qp-green, #5E7D5A)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: saving === user.id ? 'not-allowed' : 'pointer',
                          }}
                        >
                          {saving === user.id ? 'Saving…' : 'Save'}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
