'use client';

import { useDevLens } from '@/lib/devlens/context';
import { getAllEntries } from '@/lib/devlens/registry';

export default function DevLensBanner() {
  const { enabled, toggle } = useDevLens();

  if (!enabled) return null;

  const count = getAllEntries().length;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        left: 20,
        zIndex: 9997,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        background: 'var(--qp-green-dark, #3F5A40)',
        color: '#fff',
        borderRadius: 20,
        padding: '0.4rem 1rem',
        fontSize: '0.78rem',
        fontWeight: 600,
        boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
        userSelect: 'none',
        cursor: 'pointer',
      }}
      onClick={toggle}
      title="Click to disable DevLens"
    >
      <span style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: '#6EE7B7',
        display: 'inline-block',
        boxShadow: '0 0 6px #6EE7B7',
      }} />
      <span>DevLens ON</span>
      <span style={{ opacity: 0.7, fontSize: '0.72rem', fontWeight: 400 }}>· {count} elements</span>
      <span style={{ opacity: 0.6, fontSize: '0.7rem', marginLeft: 2 }}>✕</span>
    </div>
  );
}
