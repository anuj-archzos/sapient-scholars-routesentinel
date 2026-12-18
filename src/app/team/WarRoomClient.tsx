'use client';
import { useState, useEffect } from 'react';

interface Member {
  id: string;
  name: string;
  initials: string;
  role: string;
  color: string;
  quip: string;
  focus: string;
  position: 'top' | 'left' | 'right' | 'bottom';
}

const MEMBERS: Member[] = [
  {
    id: 'anuj',
    name: 'Anuj Dwivedi',
    initials: 'AD',
    role: 'Full-Stack Lead',
    color: '#3F5A40',
    quip: '"The build passes. We ship."',
    focus: 'Architecture · API Layer · DevLens',
    position: 'top',
  },
  {
    id: 'chetana',
    name: 'Chetana Umashankar',
    initials: 'CU',
    role: 'Backend Engineer',
    color: '#1E40AF',
    quip: '"Database migrations are art."',
    focus: 'DB Schema · Auth · Seed Data',
    position: 'left',
  },
  {
    id: 'bhavana',
    name: 'Bhavana Srinivas',
    initials: 'BS',
    role: 'Frontend Engineer',
    color: '#7C3AED',
    quip: '"If it looks wrong, it is wrong."',
    focus: 'UI Components · Responsiveness',
    position: 'right',
  },
  {
    id: 'arpitha',
    name: 'Arpitha V',
    initials: 'AV',
    role: 'Procurement Engineer',
    color: '#B45309',
    quip: '"Supplier trust is earned, not assumed."',
    focus: 'Supplier Scorecards · CP3 · Analytics',
    position: 'bottom',
  },
];

interface Commit {
  sha: string;
  message: string;
  date: string;
  author: string;
}

function MemberCard({ member, commits }: { member: Member; commits: Commit[] }) {
  const myCommit = commits.find(c => {
    const a = c.author.toLowerCase();
    return (
      a.includes(member.name.split(' ')[0].toLowerCase()) ||
      a.includes(member.id)
    );
  });

  const isBottom = member.position === 'bottom';

  const bubbleStyle: React.CSSProperties = {
    position: 'relative',
    background: '#fff',
    border: `1px solid ${member.color}40`,
    borderRadius: 10,
    padding: '8px 12px',
    fontSize: 12,
    color: '#374151',
    fontStyle: 'italic',
    maxWidth: 200,
    textAlign: 'center',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: 8 }}>
      {isBottom && (
        <div style={bubbleStyle}>{member.quip}</div>
      )}

      <div style={{
        width: 56, height: 56, borderRadius: '50%',
        background: member.color, color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 16, fontWeight: 800, letterSpacing: 1,
        boxShadow: `0 0 0 3px ${member.color}40, 0 4px 12px ${member.color}30`,
        flexShrink: 0,
      }}>
        {member.initials}
      </div>

      <div style={{ textAlign: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: '#1A2B1A' }}>{member.name}</div>
        <div style={{ fontSize: 11, color: member.color, fontWeight: 600 }}>{member.role}</div>
        <div style={{ fontSize: 10, color: '#9CA3AF', marginTop: 2 }}>{member.focus}</div>
      </div>

      {!isBottom && (
        <div style={bubbleStyle}>{member.quip}</div>
      )}

      {myCommit && (
        <div style={{
          background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 6,
          padding: '5px 8px', fontSize: 10, color: '#6B7280', maxWidth: 200,
          textAlign: 'center',
        }}>
          <div style={{ color: '#374151', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {myCommit.message.slice(0, 42)}{myCommit.message.length > 42 ? '…' : ''}
          </div>
          <div>{new Date(myCommit.date).toLocaleDateString()}</div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10 }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }} />
        <span style={{ color: '#6B7280' }}>Active</span>
      </div>
    </div>
  );
}

export default function WarRoomClient() {
  const [commits, setCommits] = useState<Commit[]>([]);

  useEffect(() => {
    fetch('/api/team/commits')
      .then(r => r.ok ? r.json() : { commits: [] })
      .then(d => setCommits(d.commits ?? []))
      .catch(() => {});
  }, []);

  const get = (pos: string) => MEMBERS.find(m => m.position === pos)!;

  return (
    <div style={{ padding: '24px 16px', minHeight: '100vh', background: '#F7F9F4' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#1A2B1A', margin: 0 }}>War Room</h1>
        <p style={{ color: '#6B7280', fontSize: 14, margin: '4px 0 0' }}>SAPIENT SCHOLARS — Team 11 — EXCEPTIONS 2026</p>
      </div>

      {/* Conference Table Grid: 3 columns × 3 rows */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        gridTemplateRows: 'auto auto auto',
        gap: 16,
        maxWidth: 900,
        margin: '0 auto',
        alignItems: 'center',
        justifyItems: 'center',
      }}>
        {/* Top — Anuj */}
        <div style={{ gridColumn: 2, gridRow: 1 }}>
          <MemberCard member={get('top')} commits={commits} />
        </div>

        {/* Left — Chetana */}
        <div style={{ gridColumn: 1, gridRow: 2, justifySelf: 'end' }}>
          <MemberCard member={get('left')} commits={commits} />
        </div>

        {/* Center — Conference Table */}
        <div style={{ gridColumn: 2, gridRow: 2 }}>
          <div style={{
            width: 180, height: 110,
            background: 'linear-gradient(135deg, #2D4A2D 0%, #3F5A40 60%, #4A6B4A 100%)',
            borderRadius: '50%',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.1)',
            border: '2px solid rgba(255,255,255,0.1)',
          }}>
            <div style={{ color: '#fff', fontWeight: 800, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', opacity: 0.9 }}>
              SAPIENT
            </div>
            <div style={{ color: '#7FC87A', fontWeight: 800, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase' }}>
              SCHOLARS
            </div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 9, marginTop: 4, letterSpacing: 1 }}>
              TEAM 11
            </div>
            <div style={{ width: 60, height: 1, background: 'rgba(255,255,255,0.2)', margin: '6px 0' }} />
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 9, letterSpacing: 0.5, textAlign: 'center', lineHeight: 1.4 }}>
              EXCEPTIONS 2026<br />PATH 04
            </div>
          </div>
        </div>

        {/* Right — Bhavana */}
        <div style={{ gridColumn: 3, gridRow: 2, justifySelf: 'start' }}>
          <MemberCard member={get('right')} commits={commits} />
        </div>

        {/* Bottom — Arpitha */}
        <div style={{ gridColumn: 2, gridRow: 3 }}>
          <MemberCard member={get('bottom')} commits={commits} />
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '32px auto 0', padding: '16px 20px', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 10 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#6B7280', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>Division of Work</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
          {[
            { label: 'Anuj', items: 'Full-stack architecture, API layer, DB adapter, CP1+CP2+CP4 integration, DevLens tooling' },
            { label: 'Chetana', items: 'DB schema design, seed data, authentication, CP1+CP2 backend routes' },
            { label: 'Bhavana', items: 'UI component system, dashboard layout, mobile responsiveness' },
            { label: 'Arpitha', items: 'CP3 Supplier Scorecard — scoring algorithm, Bayesian shrinkage, procurement API' },
          ].map(m => (
            <div key={m.label} style={{ fontSize: 12, color: '#374151' }}>
              <span style={{ fontWeight: 700, color: '#1A2B1A' }}>{m.label}: </span>{m.items}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
