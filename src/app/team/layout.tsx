import Link from 'next/link';

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper-bg, #FAFAF7)' }}>
      <nav style={{
        background: '#3F5A40',
        borderBottom: '2px solid #2D4A30',
        padding: '0 2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.25rem',
        height: '48px',
      }}>
        <span style={{ color: '#B8D4B8', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', marginRight: '1rem', textTransform: 'uppercase' }}>
          WAR ROOM
        </span>
        {[
          { href: '/team', label: 'Team' },
          { href: '/team/contributions', label: 'Timeline' },
          { href: '/team/decisions', label: 'Decisions' },
          { href: '/team/evolution', label: 'Evolution' },
          { href: '/docs/faq', label: 'FAQ' },
        ].map(link => (
          <Link key={link.href} href={link.href} style={{
            color: '#D4E8D4',
            textDecoration: 'none',
            fontSize: '0.8125rem',
            padding: '0.25rem 0.75rem',
            borderRadius: '4px',
            fontWeight: 500,
            transition: 'background 0.15s',
          }}
          >
            {link.label}
          </Link>
        ))}
        <div style={{ flex: 1 }} />
        <Link href="/" style={{ color: '#B8D4B8', fontSize: '0.75rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          ← Back to Ops
        </Link>
      </nav>
      <main>{children}</main>
    </div>
  );
}
