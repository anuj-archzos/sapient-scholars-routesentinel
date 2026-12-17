import Image from 'next/image';
import Link from 'next/link';
import { TEAM_MEMBERS } from '@/lib/team';

export const metadata = {
  title: 'War Room — SAPIENT SCHOLARS · THE SCHRUTE LOGISTICS',
};

export default function TeamPage() {
  return (
    <div style={{ padding: '3rem 2rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
        <p style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#3F5A40', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.5rem' }}>
          SAPIENT SCHOLARS · Team 11
        </p>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#1A2B1A', margin: '0 0 0.75rem' }}>
          The War Room
        </h1>
        <p style={{ color: '#5A6E5A', maxWidth: '540px', margin: '0 auto', lineHeight: 1.6, fontSize: '0.9375rem' }}>
          Four engineers. One shipment tracking system. Zero actual bears involved.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1.5rem',
      }}>
        {TEAM_MEMBERS.map(member => (
          <Link
            key={member.slug}
            href={`/team/${member.slug}`}
            style={{ textDecoration: 'none', display: 'block' }}
          >
            <div style={{
              background: '#FFFFFF',
              border: '1px solid #D4D4C8',
              borderRadius: '12px',
              padding: '1.75rem',
              cursor: 'pointer',
              transition: 'box-shadow 0.2s, transform 0.15s',
              position: 'relative',
              overflow: 'hidden',
            }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: member.color }} />

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginTop: '0.5rem' }}>
                <Image
                  src={member.avatar}
                  alt={member.name}
                  width={72}
                  height={72}
                  style={{ borderRadius: '50%', border: `2px solid ${member.color}`, flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.6875rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: member.color, fontWeight: 600, marginBottom: '0.25rem' }}>
                    {member.role}
                  </div>
                  <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#1A2B1A', margin: '0 0 0.25rem' }}>
                    {member.name}
                  </h2>
                  <div style={{ fontSize: '0.8rem', color: '#8A9A8A', marginBottom: '0.5rem' }}>
                    @{member.github}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: '0.8375rem', color: '#5A6E5A', lineHeight: 1.5, margin: '1rem 0 1rem', fontStyle: 'italic' }}>
                &ldquo;{member.intro}&rdquo;
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {member.technicalAreas.slice(0, 3).map(area => (
                  <span key={area} style={{
                    fontSize: '0.6875rem',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '20px',
                    background: `${member.color}18`,
                    color: member.color,
                    fontWeight: 600,
                    letterSpacing: '0.03em',
                  }}>
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ marginTop: '3rem', background: '#F5F5F0', border: '1px solid #D4D4C8', borderRadius: '8px', padding: '1.5rem', textAlign: 'center' }}>
        <p style={{ fontSize: '0.8375rem', color: '#5A6E5A', margin: 0 }}>
          <strong style={{ color: '#1A2B1A' }}>EXCEPTIONS 2026 · Path 04</strong> — RouteSentinel, a real-time shipment tracking system built over two checkpoints.{' '}
          <Link href="/team/evolution" style={{ color: '#3F5A40', fontWeight: 600 }}>View our evolution →</Link>
        </p>
      </div>
    </div>
  );
}
