'use client';

import { useState, useEffect } from 'react';
import { useDevLens } from '@/lib/devlens/context';
import Link from 'next/link';

interface UserInfo {
  id: string;
  name: string;
  email: string;
  role: string;
}

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin', admin: 'Admin', dispatch_manager: 'Dispatch Manager',
  inventory_manager: 'Inventory Manager', viewer: 'Viewer', demo: 'Demo',
};

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      style={{
        position: 'relative',
        width: 52,
        height: 28,
        borderRadius: 14,
        border: 'none',
        background: checked ? 'var(--qp-green, #5E7D5A)' : '#CBD5E1',
        cursor: 'pointer',
        transition: 'background 0.2s',
        flexShrink: 0,
        outline: 'none',
      }}
    >
      <span style={{
        position: 'absolute',
        top: 3,
        left: checked ? 26 : 3,
        width: 22,
        height: 22,
        borderRadius: '50%',
        background: '#fff',
        boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
        transition: 'left 0.2s',
      }} />
    </button>
  );
}

function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem',
      padding: '1rem 0',
      borderBottom: '1px solid var(--qp-beige, #E8DDD0)',
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--qp-charcoal, #3D3530)' }}>{label}</div>
        {description && <div style={{ fontSize: '0.8rem', color: '#888', marginTop: 2, lineHeight: 1.5 }}>{description}</div>}
      </div>
      {children}
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid var(--qp-beige, #E8DDD0)',
      borderRadius: 10,
      marginBottom: '1.5rem',
      boxShadow: '0 2px 8px rgba(61,53,48,0.05)',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '0.75rem 1.25rem',
        borderBottom: '1px solid var(--qp-beige, #E8DDD0)',
        background: 'var(--qp-paper, #FBF8F2)',
        fontWeight: 700,
        fontSize: '0.82rem',
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        color: 'var(--qp-charcoal, #3D3530)',
      }}>
        {title}
      </div>
      <div style={{ padding: '0 1.25rem' }}>
        {children}
      </div>
    </div>
  );
}

export default function SettingsClient() {
  const { enabled, toggle } = useDevLens();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [notifDelays, setNotifDelays] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('notif_delay') === 'true';
    return false;
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => { if (d.id) setUser(d); }).catch(() => {});
  }, []);

  const saveNotif = () => {
    localStorage.setItem('notif_delay', String(notifDelays));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{
      maxWidth: 720,
      margin: '0 auto',
      padding: '2rem 1.5rem 4rem',
      fontFamily: 'var(--font-geist-sans, system-ui, sans-serif)',
    }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--qp-charcoal, #3D3530)', marginBottom: '0.3rem' }}>
        Settings
      </h1>
      <p style={{ color: '#888', fontSize: '0.84rem', marginBottom: '2rem' }}>
        Preferences for your Quillmont Paper Co. operations account.
      </p>

      {/* General */}
      <SectionCard title="General">
        <SettingRow label="Application" description="The Schrute Logistics — Quillmont Paper Co. Scranton Branch">
          <span style={{ fontSize: '0.78rem', color: '#888' }}>v2.0</span>
        </SettingRow>
        <SettingRow label="Built For" description="EXCEPTIONS 2026 — Sapient Scholars, Team 11">
          <span style={{ fontSize: '0.78rem', color: 'var(--qp-green, #5E7D5A)', fontWeight: 600 }}>Hackathon</span>
        </SettingRow>
        <SettingRow label="Refresh Interval" description="Dashboard data auto-refreshes every 10 seconds">
          <span style={{ fontSize: '0.78rem', color: '#888' }}>10s</span>
        </SettingRow>
      </SectionCard>

      {/* Account */}
      <SectionCard title="Account & Security">
        {user ? (
          <>
            <SettingRow label="Name" description={user.email}>
              <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{user.name}</span>
            </SettingRow>
            <SettingRow label="Role" description="Determines which features and data you can access">
              <span style={{
                background: 'var(--qp-beige, #E8DDD0)',
                padding: '3px 10px',
                borderRadius: 12,
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--qp-charcoal, #3D3530)',
              }}>
                {ROLE_LABELS[user.role] ?? user.role}
              </span>
            </SettingRow>
          </>
        ) : (
          <div style={{ padding: '1rem 0', color: '#888', fontSize: '0.84rem' }}>Loading account info…</div>
        )}
        <SettingRow label="Session" description="JWT session stored in httpOnly cookie, expires after 8 hours">
          <Link href="/login" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); }} style={{
            fontSize: '0.8rem', color: '#dc2626', textDecoration: 'none', fontWeight: 600,
          }}>
            Sign out
          </Link>
        </SettingRow>
        {user?.role === 'super_admin' || user?.role === 'admin' ? (
          <SettingRow label="User Management" description="Manage roles and access for all accounts">
            <Link href="/admin/users" style={{
              background: 'var(--qp-green, #5E7D5A)', color: '#fff',
              padding: '4px 12px', borderRadius: 6, fontSize: '0.78rem', textDecoration: 'none', fontWeight: 600,
            }}>
              Manage →
            </Link>
          </SettingRow>
        ) : null}
      </SectionCard>

      {/* Appearance */}
      <SectionCard title="Appearance">
        <SettingRow label="Theme" description="Quillmont Paper Co. light theme — warm paper tones with forest green accents">
          <span style={{ fontSize: '0.78rem', background: 'var(--qp-beige, #E8DDD0)', padding: '3px 10px', borderRadius: 12, fontWeight: 600 }}>
            Light (default)
          </span>
        </SettingRow>
        <SettingRow label="Dark Mode" description="Dark theme planned for a future release">
          <Toggle checked={false} onChange={() => {}} />
        </SettingRow>
      </SectionCard>

      {/* Notifications */}
      <SectionCard title="Notifications">
        <SettingRow label="Delay Alerts" description="Show notifications for shipments with delayed status">
          <Toggle checked={notifDelays} onChange={() => setNotifDelays(p => !p)} />
        </SettingRow>
        <SettingRow label="Notification Source" description="Fetched from /api/notifications — constructed from shipment_history table">
          <span style={{ fontSize: '0.78rem', color: '#888' }}>Live</span>
        </SettingRow>
        <div style={{ padding: '0.75rem 0' }}>
          <button onClick={saveNotif} style={{
            background: 'var(--qp-green, #5E7D5A)', color: '#fff',
            border: 'none', borderRadius: 6, padding: '6px 16px',
            fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer',
          }}>
            {saved ? 'Saved ✓' : 'Save preferences'}
          </button>
        </div>
      </SectionCard>

      {/* Developer Tools — DevLens toggle most prominent */}
      <SectionCard title="Developer Tools">
        <div style={{
          background: enabled ? 'rgba(94,125,90,0.07)' : 'var(--qp-paper, #FBF8F2)',
          border: enabled ? '2px solid var(--qp-green, #5E7D5A)' : '1px solid var(--qp-beige, #E8DDD0)',
          borderRadius: 10,
          padding: '1.25rem',
          margin: '0.75rem 0',
          transition: 'border-color 0.2s, background 0.2s',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--qp-charcoal, #3D3530)', display: 'flex', alignItems: 'center', gap: 8 }}>
                Dev Read Mode
                {enabled && (
                  <span style={{ background: 'var(--qp-green, #5E7D5A)', color: '#fff', borderRadius: 10, padding: '1px 8px', fontSize: '0.68rem', fontWeight: 700 }}>
                    ON
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.84rem', color: '#555', marginTop: 6, lineHeight: 1.6, maxWidth: 480 }}>
                Explore the engineering behind every part of The Schrute Logistics. Understand what each component does, why it exists, how it works and which APIs and data structures power it.
              </div>
              {enabled && (
                <div style={{ marginTop: 10, fontSize: '0.78rem', color: 'var(--qp-green-dark, #3F5A40)', fontWeight: 500 }}>
                  Hover over any highlighted element to see its explanation. Click to open the full engineering inspector.
                </div>
              )}
            </div>
            <div style={{ marginTop: 2 }}>
              <Toggle checked={enabled} onChange={toggle} />
            </div>
          </div>
        </div>

        <SettingRow label="Dev-Ultra" description="VS Code-inspired code explorer — inspect actual source files">
          <Link href="/dev-ultra" style={{
            background: '#1E1E1E', color: '#9CDCFE',
            padding: '4px 12px', borderRadius: 6, fontSize: '0.78rem', textDecoration: 'none', fontWeight: 600,
            fontFamily: 'monospace',
          }}>
            Open →
          </Link>
        </SettingRow>
      </SectionCard>

      {/* Application Info */}
      <SectionCard title="Application Information">
        <SettingRow label="Project" description="EXCEPTIONS 2026 · Path 04 · Shipment Tracking + Inventory Intelligence">
          <span style={{ fontSize: '0.78rem', color: '#888' }}>CP2</span>
        </SettingRow>
        <SettingRow label="Team" description="Sapient Scholars — Anuj Dwivedi, Chetana Umashankar, Arpitha V, Bhavana Srinivas">
          <Link href="/team" style={{ fontSize: '0.78rem', color: 'var(--qp-green, #5E7D5A)', textDecoration: 'none', fontWeight: 600 }}>War Room →</Link>
        </SettingRow>
        <SettingRow label="Stack" description="Next.js 15, TypeScript, Tailwind, SQLite / Neon PostgreSQL, jose JWT">
          <Link href="/about" style={{ fontSize: '0.78rem', color: 'var(--qp-green, #5E7D5A)', textDecoration: 'none', fontWeight: 600 }}>About →</Link>
        </SettingRow>
        <SettingRow label="Repository" description="github.com/anuj-archzos/sapient-scholars-routesentinel">
          <span style={{ fontSize: '0.78rem', color: '#888' }}>Public</span>
        </SettingRow>
      </SectionCard>
    </div>
  );
}
