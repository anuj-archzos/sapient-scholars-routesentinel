import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TEAM_MEMBERS, getMemberBySlug } from '@/lib/team';
import { getMergedPRs } from '@/lib/github';

export function generateStaticParams() {
  return TEAM_MEMBERS.map(m => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = getMemberBySlug(slug);
  if (!member) return { title: 'Not Found' };
  return { title: `${member.name} — War Room` };
}

export default async function MemberPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = getMemberBySlug(slug);
  if (!member) notFound();

  const prs = await getMergedPRs().catch(() => []);
  const memberPRs = prs.filter(pr => pr.number && member.prNumbers.includes(pr.number));

  return (
    <div style={{ padding: '3rem 2rem', maxWidth: '860px', margin: '0 auto' }}>
      <Link href="/team" style={{ color: '#3F5A40', fontSize: '0.8375rem', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '2rem' }}>
        ← Back to War Room
      </Link>

      <div style={{
        background: '#FFFFFF',
        border: '1px solid #D4D4C8',
        borderRadius: '12px',
        overflow: 'hidden',
        marginBottom: '1.5rem',
      }}>
        <div style={{ height: '6px', background: member.color }} />
        <div style={{ padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
          <Image
            src={member.avatar}
            alt={member.name}
            width={96}
            height={96}
            style={{ borderRadius: '50%', border: `3px solid ${member.color}`, flexShrink: 0 }}
          />
          <div>
            <div style={{ fontSize: '0.6875rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: member.color, fontWeight: 600, marginBottom: '0.4rem' }}>
              {member.role}
            </div>
            <h1 style={{ fontSize: '1.625rem', fontWeight: 700, color: '#1A2B1A', margin: '0 0 0.3rem' }}>
              {member.name}
            </h1>
            <div style={{ fontSize: '0.875rem', color: '#6A7E6A', marginBottom: '0.5rem' }}>
              {member.institution && <span>{member.institution} · </span>}
              <a href={`https://github.com/${member.github}`} target="_blank" rel="noreferrer" style={{ color: '#3F5A40' }}>
                @{member.github}
              </a>
            </div>
            <p style={{ fontSize: '0.875rem', color: '#5A6E5A', fontStyle: 'italic', margin: 0 }}>
              &ldquo;{member.intro}&rdquo;
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #D4D4C8', borderRadius: '8px', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#3F5A40', fontWeight: 700, margin: '0 0 1rem' }}>
            Checkpoint 1
          </h2>
          <ul style={{ margin: 0, padding: '0 0 0 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {member.checkpoints.cp1.map((item, i) => (
              <li key={i} style={{ fontSize: '0.8375rem', color: '#3A4E3A', lineHeight: 1.4 }}>{item}</li>
            ))}
          </ul>
        </div>
        <div style={{ background: '#FFFFFF', border: '1px solid #D4D4C8', borderRadius: '8px', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#3F5A40', fontWeight: 700, margin: '0 0 1rem' }}>
            Checkpoint 2
          </h2>
          <ul style={{ margin: 0, padding: '0 0 0 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {member.checkpoints.cp2.map((item, i) => (
              <li key={i} style={{ fontSize: '0.8375rem', color: '#3A4E3A', lineHeight: 1.4 }}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div style={{ background: '#FFFFFF', border: '1px solid #D4D4C8', borderRadius: '8px', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#3F5A40', fontWeight: 700, margin: '0 0 1rem' }}>
          Technical Deep Dive
        </h2>
        {member.deepDive.split('\n\n').map((para, i) => (
          <p key={i} style={{ fontSize: '0.875rem', color: '#3A4E3A', lineHeight: 1.65, margin: '0 0 0.75rem' }}>
            {para}
          </p>
        ))}
      </div>

      {memberPRs.length > 0 && (
        <div style={{ background: '#FFFFFF', border: '1px solid #D4D4C8', borderRadius: '8px', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#3F5A40', fontWeight: 700, margin: '0 0 1rem' }}>
            Merged Pull Requests
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {memberPRs.map(pr => (
              <a key={pr.number} href={pr.html_url} target="_blank" rel="noreferrer" style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none',
                padding: '0.75rem', background: '#F8F8F4', borderRadius: '6px', border: '1px solid #E8E8E0',
              }}>
                <span style={{ fontSize: '0.75rem', color: '#3F5A40', fontWeight: 700, fontFamily: 'monospace', background: '#D4E8D4', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                  #{pr.number}
                </span>
                <span style={{ flex: 1, fontSize: '0.875rem', color: '#1A2B1A', fontWeight: 500 }}>{pr.title}</span>
                <span style={{ fontSize: '0.75rem', color: '#8A9A8A' }}>↗</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
