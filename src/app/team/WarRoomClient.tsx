'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import type { ContributionEvent } from '@/app/api/team/events/route';

const MEMBERS = [
  { slug: 'anuj',    name: 'Anuj Dwivedi',       role: 'Lead Architect',                   color: '#3F5A40', accent: '#5E8A5E', avatar: '/assets/team/anuj.svg',    pos: 'tl',
    quips: ['Pushing to main again…', 'The DB adapter is beautiful.', 'Auth done. Ship it.', 'This architecture speaks for itself.', 'Bears. Beets. Deployments.'] },
  { slug: 'arpitha', name: 'Arpitha V',           role: 'Analytics & Forecasting Engineer', color: '#4A7FA5', accent: '#6AAAD0', avatar: '/assets/team/arpitha.svg', pos: 'tr',
    quips: ['The forecast model is converging.', 'Data doesn\'t lie.', 'Reorder point calculated.', 'API returning 200.', 'The chart speaks for itself.'] },
  { slug: 'chetana', name: 'Chetana U',           role: 'Systems Architect',                color: '#7A6FA5', accent: '#9A8FCC', avatar: '/assets/team/chetana.svg', pos: 'bl',
    quips: ['Diagram updated.', 'Schema migrated cleanly.', 'The ERD is ready.', 'Seed data committed.', 'Architecture is solid.'] },
  { slug: 'bhavana', name: 'Bhavana S',           role: 'UI Engineer',                      color: '#5E7D5A', accent: '#7FAF7A', avatar: '/assets/team/bhavana.svg', pos: 'br',
    quips: ['Filter component done.', 'Notifications wired up.', 'Mobile layout fixed.', 'Stockroom tab complete.', 'The UI is clean.'] },
];

const MODULE_COLORS: Record<string, string> = {
  'Foundation': '#6B7280',
  'Database Layer': '#B45309',
  'Office Theme': '#7C3AED',
  'Auth & Security': '#DC2626',
  'Shipment Tracking': '#2563EB',
  'Analytics': '#059669',
  'Notifications & Search': '#D97706',
  'Inventory Intelligence': '#0891B2',
  'Deployment': '#4B5563',
  'Team Pages': '#7C3AED',
  'Developer Tools': '#1D4ED8',
  'Documentation': '#6B7280',
};

const SPEEDS = [1, 2, 4, 8] as const;
type Speed = typeof SPEEDS[number];
type Filter = 'all' | 'anuj' | 'arpitha' | 'chetana' | 'bhavana';

interface Props {
  initialEvents: ContributionEvent[];
  dataSource: string;
  fetchedAt: string;
}

function formatTime(ts: string) {
  const d = new Date(ts);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ' · ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function formatRelTime(ts: string) {
  const d = new Date(ts);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + ' ' +
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function ProgressBar({ value, max, onSeek }: { value: number; max: number; onSeek: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const pct = max > 0 ? (value / max) * 100 : 0;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    onSeek(Math.round(x * max));
  };

  return (
    <div ref={ref} onClick={handleClick} style={{
      flex: 1, height: 6, background: 'rgba(255,255,255,0.2)', borderRadius: 3, cursor: 'pointer', position: 'relative', minWidth: 80,
    }}>
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0,
        width: `${pct}%`, background: '#7FC87A', borderRadius: 3,
        transition: 'width 0.3s ease',
      }} />
      <div style={{
        position: 'absolute', top: '50%', left: `${pct}%`,
        transform: 'translate(-50%, -50%)',
        width: 12, height: 12, borderRadius: '50%',
        background: '#fff', boxShadow: '0 0 6px rgba(0,0,0,0.4)',
      }} />
    </div>
  );
}

function DeskPanel({
  member, isActive, lastEvent, currentEvent, eventIndex,
}: {
  member: typeof MEMBERS[0];
  isActive: boolean;
  lastEvent: ContributionEvent | null;
  currentEvent: ContributionEvent | null;
  eventIndex: number;
}) {
  const [quipIdx] = useState(() => Math.floor(Math.random() * member.quips.length));
  const showQuip = isActive && currentEvent;
  const modColor = lastEvent ? (MODULE_COLORS[lastEvent.module] ?? '#6B7280') : '#ccc';

  return (
    <div style={{
      background: isActive
        ? `linear-gradient(135deg, #fff 0%, ${member.color}0A 100%)`
        : '#fff',
      border: `2px solid ${isActive ? member.color : '#E5E7EB'}`,
      borderRadius: 16,
      padding: '1.25rem',
      position: 'relative',
      transition: 'all 0.4s ease',
      boxShadow: isActive
        ? `0 0 0 1px ${member.color}30, 0 8px 32px ${member.color}20`
        : '0 2px 8px rgba(0,0,0,0.05)',
      minHeight: 220,
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    }}>
      {/* Active glow strip */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: isActive ? member.color : 'transparent',
        borderRadius: '16px 16px 0 0',
        transition: 'background 0.3s',
      }} />

      {/* Activity indicator */}
      <div style={{
        position: 'absolute', top: 10, right: 10,
        display: 'flex', alignItems: 'center', gap: 5,
        fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.08em',
        color: isActive ? member.color : '#ccc',
        textTransform: 'uppercase',
      }}>
        <span style={{
          width: 7, height: 7, borderRadius: '50%',
          background: isActive ? member.color : '#ccc',
          display: 'inline-block',
          animation: isActive ? 'warPulse 1.5s ease-in-out infinite' : 'none',
        }} />
        {isActive ? 'Active' : 'Idle'}
      </div>

      {/* Avatar + name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          position: 'relative',
          border: `2px solid ${isActive ? member.color : '#E5E7EB'}`,
          borderRadius: '50%',
          padding: 2,
          transition: 'border-color 0.3s',
          flexShrink: 0,
        }}>
          <Image
            src={member.avatar}
            alt={member.name}
            width={56}
            height={56}
            style={{
              borderRadius: '50%',
              filter: isActive ? 'none' : 'grayscale(30%)',
              transition: 'filter 0.3s',
              animation: isActive ? 'warBob 1.2s ease-in-out infinite' : 'none',
              display: 'block',
            }}
          />
        </div>
        <div>
          <div style={{ fontSize: '0.6rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: member.color, fontWeight: 700 }}>
            {member.role}
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1A2B1A', marginTop: 1 }}>{member.name}</div>
          <div style={{ fontSize: '0.72rem', color: '#9CA3AF', marginTop: 1 }}>@{member.slug === 'anuj' ? 'anuj-archzos' : member.slug === 'arpitha' ? '06ARPITHA' : member.slug === 'chetana' ? 'Chetana-Umashankar' : 'Bhavana17-Srinivas'}</div>
        </div>
      </div>

      {/* Speech bubble — fictionalized */}
      {showQuip && (
        <div style={{
          background: `${member.color}12`,
          border: `1px dashed ${member.color}50`,
          borderRadius: 10,
          padding: '0.5rem 0.75rem',
          fontSize: '0.75rem',
          color: member.color,
          fontStyle: 'italic',
          lineHeight: 1.5,
          animation: 'warFadeIn 0.4s ease',
        }}>
          &ldquo;{member.quips[(quipIdx + eventIndex) % member.quips.length]}&rdquo;
          <span style={{ display: 'block', fontSize: '0.6rem', color: '#aaa', fontStyle: 'normal', marginTop: 3 }}>
            ✦ fictionalized narration
          </span>
        </div>
      )}

      {/* Last event card */}
      {lastEvent && (
        <div style={{
          background: '#F9FAFB',
          border: '1px solid #E5E7EB',
          borderLeft: `3px solid ${modColor}`,
          borderRadius: 8,
          padding: '0.6rem 0.75rem',
          fontSize: '0.76rem',
          animation: isActive && currentEvent?.id === lastEvent.id ? 'warSlideUp 0.4s ease' : 'none',
          lineHeight: 1.4,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
            {lastEvent.type === 'pr' ? (
              <span style={{ background: '#7C3AED', color: '#fff', fontSize: '0.6rem', fontWeight: 700, padding: '1px 6px', borderRadius: 4 }}>
                PR #{lastEvent.prNumber}
              </span>
            ) : (
              <span style={{ background: '#374151', color: '#fff', fontSize: '0.6rem', fontWeight: 700, padding: '1px 6px', borderRadius: 4, fontFamily: 'monospace' }}>
                {lastEvent.commitSha ?? 'commit'}
              </span>
            )}
            <span style={{
              background: `${modColor}18`, color: modColor, fontSize: '0.6rem',
              fontWeight: 600, padding: '1px 6px', borderRadius: 4,
            }}>
              {lastEvent.module}
            </span>
          </div>
          <div style={{ color: '#1F2937', fontWeight: 600, fontSize: '0.75rem', lineClamp: 2, WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {lastEvent.title}
          </div>
          <div style={{ color: '#6B7280', fontSize: '0.68rem', marginTop: 3 }}>
            {formatRelTime(lastEvent.timestamp)}
          </div>
        </div>
      )}
    </div>
  );
}

function TimelineBar({ events, currentIndex, filter, onSeek }: {
  events: ContributionEvent[]; currentIndex: number; filter: Filter; onSeek: (i: number) => void;
}) {
  if (events.length === 0) return null;
  const minTs = new Date(events[0].timestamp).getTime();
  const maxTs = new Date(events[events.length - 1].timestamp).getTime();
  const range = maxTs - minTs || 1;

  return (
    <div style={{ position: 'relative', height: 32, background: '#F3F4F6', borderRadius: 8, overflow: 'hidden', marginTop: '0.5rem' }}>
      {events.map((e, i) => {
        const member = MEMBERS.find(m => m.slug === e.contributor);
        const pct = ((new Date(e.timestamp).getTime() - minTs) / range) * 100;
        const isCurrent = i === currentIndex;
        return (
          <button
            key={e.id}
            onClick={() => onSeek(i)}
            title={`${e.title} — ${e.contributor}`}
            style={{
              position: 'absolute',
              left: `${pct}%`,
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: isCurrent ? 14 : 8,
              height: isCurrent ? 14 : 8,
              borderRadius: '50%',
              background: member?.color ?? '#6B7280',
              border: isCurrent ? '2px solid white' : 'none',
              boxShadow: isCurrent ? `0 0 8px ${member?.color ?? '#6B7280'}` : 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
              zIndex: isCurrent ? 10 : 1,
              padding: 0,
            }}
          />
        );
      })}
    </div>
  );
}

export default function WarRoomClient({ initialEvents, dataSource, fetchedAt }: Props) {
  const [allEvents] = useState<ContributionEvent[]>(initialEvents);
  const [filter, setFilter] = useState<Filter>('all');
  const [speed, setSpeed] = useState<Speed>(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const filteredEvents = filter === 'all' ? allEvents : allEvents.filter(e => e.contributor === filter);
  const currentEvent = filteredEvents[currentIndex] ?? null;

  // Last event per member (up to current index)
  const lastEventByMember = useCallback((): Record<string, ContributionEvent | null> => {
    const result: Record<string, ContributionEvent | null> = { anuj: null, arpitha: null, chetana: null, bhavana: null };
    for (let i = 0; i <= currentIndex && i < filteredEvents.length; i++) {
      const e = filteredEvents[i];
      result[e.contributor] = e;
    }
    return result;
  }, [currentIndex, filteredEvents]);

  const lastEvents = lastEventByMember();

  const clearTimer = () => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
  };

  useEffect(() => {
    clearTimer();
    if (!isPlaying) return;
    if (currentIndex >= filteredEvents.length - 1) { setIsPlaying(false); return; }
    const delay = Math.max(300, 2000 / speed);
    intervalRef.current = setInterval(() => {
      setCurrentIndex(i => {
        if (i >= filteredEvents.length - 1) { clearTimer(); setIsPlaying(false); return i; }
        return i + 1;
      });
    }, delay);
    return clearTimer;
  }, [isPlaying, speed, filteredEvents.length]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsPlaying(false);
  }, [filter]);

  const handlePlay = () => {
    if (currentIndex >= filteredEvents.length - 1) setCurrentIndex(0);
    setIsPlaying(true);
  };
  const handlePause = () => setIsPlaying(false);
  const handleReset = () => { setIsPlaying(false); setCurrentIndex(0); };
  const handlePrev = () => setCurrentIndex(i => Math.max(0, i - 1));
  const handleNext = () => setCurrentIndex(i => Math.min(filteredEvents.length - 1, i + 1));
  const handleSeek = (i: number) => { setCurrentIndex(Math.max(0, Math.min(filteredEvents.length - 1, i))); };

  return (
    <>
      {/* CSS animations injected once */}
      <style>{`
        @keyframes warPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(1.4)} }
        @keyframes warBob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
        @keyframes warFadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes warSlideUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div style={{ fontFamily: 'var(--font-geist-sans, system-ui, sans-serif)' }}>
        {/* Header */}
        <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 20, padding: '4px 14px', fontSize: '0.72rem', fontWeight: 700, color: '#15803D', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: dataSource === 'github_live' ? '#22C55E' : '#F59E0B', display: 'inline-block' }} />
            {dataSource === 'github_live' ? 'Live GitHub Data' : 'Verified Snapshot'} · {filteredEvents.length} events
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#1A2B1A', margin: '0 0 0.4rem' }}>
            The War Room
          </h1>
          <p style={{ color: '#5A6E5A', fontSize: '0.9rem', margin: 0 }}>
            Four engineers. One logistics platform. Watch the history unfold.
          </p>
        </div>

        {/* Controls bar */}
        <div style={{
          background: '#1A2B1A',
          borderRadius: 14,
          padding: '0.9rem 1.25rem',
          marginBottom: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '0.75rem',
        }}>
          {/* Playback buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button onClick={handlePrev} disabled={currentIndex === 0} style={ctrlBtn(false)} title="Previous">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16"><path d="M9.197 2L5 8l4.197 6H11L6.803 8 11 2z"/><rect x="4" y="2" width="1.5" height="12" rx="0.75"/></svg>
            </button>
            {isPlaying ? (
              <button onClick={handlePause} style={ctrlBtn(true, '#7FC87A')} title="Pause">
                <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16"><rect x="4" y="2" width="3" height="12" rx="1"/><rect x="9" y="2" width="3" height="12" rx="1"/></svg>
              </button>
            ) : (
              <button onClick={handlePlay} style={ctrlBtn(false)} title="Play">
                <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>
              </button>
            )}
            <button onClick={handleReset} style={ctrlBtn(false)} title="Reset">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16"><path d="M2 8A6 6 0 1 1 4.5 12.3l1.1-.9A4.5 4.5 0 1 0 3.5 8H5l-2 2.5L1 8z"/></svg>
            </button>
            <button onClick={handleNext} disabled={currentIndex >= filteredEvents.length - 1} style={ctrlBtn(false)} title="Next">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16"><path d="M6.803 2L11 8 6.803 14H5L9.197 8 5 2z"/><rect x="10.5" y="2" width="1.5" height="12" rx="0.75"/></svg>
            </button>
          </div>

          {/* Progress bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 120 }}>
            <ProgressBar value={currentIndex} max={Math.max(filteredEvents.length - 1, 1)} onSeek={handleSeek} />
            <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap', minWidth: 52, textAlign: 'right' }}>
              {currentIndex + 1} / {filteredEvents.length}
            </span>
          </div>

          {/* Speed */}
          <div style={{ display: 'flex', gap: 4 }}>
            {SPEEDS.map(s => (
              <button key={s} onClick={() => setSpeed(s)} style={{
                padding: '3px 9px', borderRadius: 6, fontSize: '0.72rem', fontWeight: 700, border: 'none', cursor: 'pointer',
                background: speed === s ? '#7FC87A' : 'rgba(255,255,255,0.1)',
                color: speed === s ? '#1A2B1A' : 'rgba(255,255,255,0.7)',
                transition: 'all 0.15s',
              }}>
                {s}×
              </button>
            ))}
          </div>

          {/* Filter by member */}
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {(['all', ...MEMBERS.map(m => m.slug)] as Filter[]).map(f => {
              const member = MEMBERS.find(m => m.slug === f);
              return (
                <button key={f} onClick={() => setFilter(f)} style={{
                  padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 600,
                  border: 'none', cursor: 'pointer',
                  background: filter === f ? (member?.color ?? '#5E8A5E') : 'rgba(255,255,255,0.1)',
                  color: 'white',
                  transition: 'all 0.15s',
                }}>
                  {f === 'all' ? 'All' : member?.name.split(' ')[0] ?? f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Timeline strip */}
        <TimelineBar events={filteredEvents} currentIndex={currentIndex} filter={filter} onSeek={handleSeek} />

        {/* 2×2 Desk Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1rem',
          marginTop: '1rem',
        }}>
          {MEMBERS.map((member, mi) => (
            <DeskPanel
              key={member.slug}
              member={member}
              isActive={currentEvent?.contributor === member.slug}
              lastEvent={lastEvents[member.slug] ?? null}
              currentEvent={currentEvent}
              eventIndex={currentIndex + mi}
            />
          ))}
        </div>

        {/* Event Detail Panel */}
        {currentEvent && (
          <div style={{
            marginTop: '1.25rem',
            background: '#fff',
            border: '1px solid #E5E7EB',
            borderLeft: `4px solid ${MEMBERS.find(m => m.slug === currentEvent.contributor)?.color ?? '#6B7280'}`,
            borderRadius: 12,
            padding: '1.25rem',
            animation: 'warFadeIn 0.3s ease',
          }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  {currentEvent.type === 'pr' ? (
                    <span style={{ background: '#7C3AED', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: 5 }}>
                      PR #{currentEvent.prNumber}
                    </span>
                  ) : (
                    <span style={{ background: '#374151', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: 5, fontFamily: 'monospace' }}>
                      {currentEvent.commitSha ?? 'commit'}
                    </span>
                  )}
                  <span style={{
                    background: `${MODULE_COLORS[currentEvent.module] ?? '#6B7280'}18`,
                    color: MODULE_COLORS[currentEvent.module] ?? '#6B7280',
                    fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: 5,
                  }}>
                    {currentEvent.module}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: '#9CA3AF' }}>
                    {formatTime(currentEvent.timestamp)}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1A2B1A', marginBottom: 6 }}>
                  {currentEvent.title}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#374151', marginBottom: 4, lineHeight: 1.6 }}>
                  {currentEvent.description}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#6B7280', fontStyle: 'italic' }}>
                  Why it mattered: {currentEvent.why}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {(() => { const m = MEMBERS.find(x => x.slug === currentEvent.contributor); return m ? (
                    <>
                      <Image src={m.avatar} alt={m.name} width={32} height={32} style={{ borderRadius: '50%', border: `2px solid ${m.color}` }} />
                      <div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1A2B1A' }}>{m.name}</div>
                        <div style={{ fontSize: '0.68rem', color: m.color, fontWeight: 600 }}>{m.role}</div>
                      </div>
                    </>
                  ) : null; })()}
                </div>
                {currentEvent.htmlUrl && currentEvent.htmlUrl !== '#' && (
                  <a href={currentEvent.htmlUrl} target="_blank" rel="noopener noreferrer" style={{
                    fontSize: '0.76rem', color: '#2563EB', textDecoration: 'none', fontWeight: 600,
                    padding: '4px 12px', border: '1px solid #93C5FD', borderRadius: 6,
                  }}>
                    View on GitHub →
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Module legend */}
        <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {Object.entries(MODULE_COLORS).map(([mod, color]) => (
            <span key={mod} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              fontSize: '0.68rem', color: '#374151', fontWeight: 500,
            }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: color, display: 'inline-block', flexShrink: 0 }} />
              {mod}
            </span>
          ))}
        </div>

        {/* Footer note */}
        <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: '#F9FAFB', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: '0.74rem', color: '#6B7280' }}>
          Data source: <strong style={{ color: '#374151' }}>{dataSource === 'github_live' ? 'Live GitHub API' : 'Verified contribution snapshot'}</strong>
          {' '}· Fetched {new Date(fetchedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
          {dataSource !== 'github_live' && ' · GitHub rate limit or missing GITHUB_TOKEN — showing last verified snapshot'}
          {' '}· Speech bubbles are fictionalized narration, not recorded conversations.
        </div>
      </div>
    </>
  );
}

function ctrlBtn(active: boolean, activeColor?: string): React.CSSProperties {
  return {
    width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: active ? (activeColor ?? 'rgba(255,255,255,0.2)') : 'rgba(255,255,255,0.1)',
    color: active ? (activeColor ? '#1A2B1A' : 'white') : 'rgba(255,255,255,0.8)',
    transition: 'all 0.15s',
  };
}
