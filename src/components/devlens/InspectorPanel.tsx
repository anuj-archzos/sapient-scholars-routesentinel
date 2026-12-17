'use client';

import { useEffect } from 'react';
import { useDevLens } from '@/lib/devlens/context';
import { getEntry } from '@/lib/devlens/registry';
import { getFileInsight } from '@/lib/devlens/fileInsights';
import type { ApiEndpoint } from '@/lib/devlens/types';

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: '#16a34a', POST: '#2563eb', PATCH: '#d97706', DELETE: '#dc2626', PUT: '#7c3aed',
  };
  return (
    <span style={{
      display: 'inline-block',
      padding: '1px 7px',
      borderRadius: 4,
      fontSize: '0.72rem',
      fontWeight: 700,
      fontFamily: 'monospace',
      background: colors[method] || '#888',
      color: '#fff',
      marginRight: 6,
    }}>
      {method}
    </span>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{
        fontSize: '0.72rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        color: 'var(--qp-green, #5E7D5A)',
        marginBottom: '0.4rem',
      }}>
        {title}
      </div>
      {children}
    </div>
  );
}

const CP_COLORS: Record<string, { bg: string; color: string; label: string }> = {
  cp1:  { bg: '#D1FAE5', color: '#065F46', label: 'CP1' },
  cp2:  { bg: '#DBEAFE', color: '#1E40AF', label: 'CP2' },
  both: { bg: '#EDE9FE', color: '#5B21B6', label: 'CP1+2' },
  infra:{ bg: '#FEF3C7', color: '#92400E', label: 'INFRA' },
};

export default function InspectorPanel() {
  const { activeEntry, setActiveEntry, enabled } = useDevLens();
  const entry = activeEntry ? getEntry(activeEntry) : null;
  const fileInsight = entry ? getFileInsight(entry.componentFile) : null;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEntry(null);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setActiveEntry]);

  if (!enabled || !entry) return null;

  return (
    <>
      {/* Overlay — click to close on mobile */}
      <div
        onClick={() => setActiveEntry(null)}
        style={{
          position: 'fixed', inset: 0, zIndex: 9998,
          background: 'rgba(0,0,0,0.3)',
        }}
      />

      {/* Panel */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(400px, 100vw)',
          zIndex: 9999,
          background: '#fff',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.15)',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'var(--font-geist-sans, system-ui, sans-serif)',
        }}
      >
        {/* Header */}
        <div style={{
          background: 'var(--qp-green-dark, #3F5A40)',
          color: '#fff',
          padding: '1rem 1.25rem',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '1rem',
          flexShrink: 0,
        }}>
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.7, marginBottom: 4 }}>
              DevLens Inspector
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.3 }}>{entry.name}</div>
            <div style={{ fontSize: '0.82rem', opacity: 0.85, marginTop: 4, lineHeight: 1.5 }}>{entry.shortDesc}</div>
          </div>
          <button
            onClick={() => setActiveEntry(null)}
            aria-label="Close inspector"
            style={{
              background: 'rgba(255,255,255,0.15)',
              border: 'none',
              color: '#fff',
              borderRadius: '50%',
              width: 32,
              height: 32,
              cursor: 'pointer',
              fontSize: '1.1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.25rem', flex: 1, fontSize: '0.86rem', color: 'var(--qp-charcoal, #3D3530)', lineHeight: 1.65 }}>

          <Section title="Business Purpose">
            <p style={{ margin: 0, color: '#444' }}>{entry.businessPurpose}</p>
          </Section>

          <Section title="How It Works">
            <p style={{ margin: 0, color: '#444' }}>{entry.howItWorks}</p>
          </Section>

          {entry.dataFlow && (
            <Section title="Data Flow">
              <div style={{
                background: '#F8F9FA',
                border: '1px solid #E8DDD0',
                borderRadius: 6,
                padding: '0.6rem 0.8rem',
                fontSize: '0.78rem',
                fontFamily: 'monospace',
                color: '#3D3530',
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
              }}>
                {entry.dataFlow}
              </div>
            </Section>
          )}

          {entry.apiEndpoints && entry.apiEndpoints.length > 0 && (
            <Section title="API Endpoints">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {entry.apiEndpoints.map((ep: ApiEndpoint, i: number) => (
                  <div key={i} style={{
                    background: '#F8F9FA',
                    border: '1px solid #E8DDD0',
                    borderRadius: 6,
                    padding: '0.6rem 0.8rem',
                  }}>
                    <div style={{ marginBottom: 4 }}>
                      <MethodBadge method={ep.method} />
                      <code style={{ fontSize: '0.78rem', color: '#3D3530', background: '#EEE', padding: '1px 5px', borderRadius: 3 }}>{ep.path}</code>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#555' }}>{ep.purpose}</div>
                    <div style={{ fontSize: '0.74rem', color: '#888', marginTop: 3 }}>
                      Auth: {ep.auth}
                      {ep.permission && <span> · Permission: <code style={{ background: '#EEE', padding: '0 3px', borderRadius: 2 }}>{ep.permission}</code></span>}
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {entry.dbTables && entry.dbTables.length > 0 && (
            <Section title="Database Tables">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {entry.dbTables.map(t => (
                  <span key={t} style={{
                    background: 'var(--qp-beige, #E8DDD0)',
                    color: 'var(--qp-charcoal, #3D3530)',
                    borderRadius: 5,
                    padding: '2px 10px',
                    fontSize: '0.76rem',
                    fontFamily: 'monospace',
                    fontWeight: 600,
                  }}>{t}</span>
                ))}
              </div>
            </Section>
          )}

          {entry.requiredPermission && (
            <Section title="Required Permission">
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#FEF3C7',
                border: '1px solid #FCD34D',
                borderRadius: 6,
                padding: '0.3rem 0.7rem',
                fontSize: '0.78rem',
              }}>
                <span>🔐</span>
                <code style={{ fontWeight: 700, color: '#92400E' }}>{entry.requiredPermission}</code>
              </div>
              <p style={{ fontSize: '0.76rem', color: '#888', marginTop: 6 }}>
                Defined in <code>src/lib/permissions.ts</code> PERMISSIONS map.
              </p>
            </Section>
          )}

          {entry.learningConcepts && entry.learningConcepts.length > 0 && (
            <Section title="Engineering Concepts">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {entry.learningConcepts.map(c => (
                  <span key={c} style={{
                    background: 'var(--qp-green-wash, #E8F0E8)',
                    color: 'var(--qp-green-dark, #3F5A40)',
                    borderRadius: 20,
                    padding: '2px 10px',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                  }}>{c}</span>
                ))}
              </div>
            </Section>
          )}

          <Section title="Component File">
            <div style={{
              background: '#1E1E1E',
              borderRadius: 6,
              padding: '0.5rem 0.8rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}>
              <code style={{ color: '#9CDCFE', fontSize: '0.78rem' }}>{entry.componentFile}</code>
              <a
                href={`/dev-ultra`}
                style={{
                  background: 'var(--qp-green, #5E7D5A)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  padding: '2px 8px',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                Dev-Ultra →
              </a>
            </div>
          </Section>

          {fileInsight && (() => {
            const cp = CP_COLORS[fileInsight.checkpoint] ?? CP_COLORS.infra;
            return (
              <>
                <div style={{ borderTop: '2px solid var(--qp-beige, #E8DDD0)', margin: '1rem 0', paddingTop: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--qp-green, #5E7D5A)' }}>
                      File Insights
                    </div>
                    <span style={{ display: 'inline-block', background: cp.bg, color: cp.color, fontSize: '0.65rem', fontWeight: 700, padding: '1px 7px', borderRadius: 4, letterSpacing: '0.06em' }}>
                      {cp.label}
                    </span>
                    {fileInsight.lines && (
                      <span style={{ fontSize: '0.68rem', color: '#888', marginLeft: 'auto' }}>~{fileInsight.lines} lines</span>
                    )}
                  </div>
                </div>

                <Section title="File Purpose">
                  <p style={{ margin: 0, color: '#444', fontSize: '0.82rem' }}>{fileInsight.purpose}</p>
                </Section>

                <Section title="Tech &amp; Patterns">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {fileInsight.tech.map(t => (
                      <span key={t} style={{
                        background: '#F3F4F6', color: '#1F2937', borderRadius: 4,
                        padding: '2px 7px', fontSize: '0.72rem', fontFamily: 'monospace',
                        border: '1px solid #E5E7EB',
                      }}>{t}</span>
                    ))}
                  </div>
                </Section>

                {fileInsight.apis && fileInsight.apis.length > 0 && (
                  <Section title="Routes Used">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {fileInsight.apis.map(a => (
                        <code key={a} style={{
                          display: 'block', background: '#F0FDF4', color: '#14532D',
                          border: '1px solid #BBF7D0', borderRadius: 4, padding: '2px 8px',
                          fontSize: '0.74rem',
                        }}>{a}</code>
                      ))}
                    </div>
                  </Section>
                )}

                {fileInsight.decisions && fileInsight.decisions.length > 0 && (
                  <Section title="Design Decisions">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {fileInsight.decisions.map((d, i) => (
                        <div key={i} style={{
                          borderLeft: '3px solid var(--qp-green-dark, #3F5A40)',
                          paddingLeft: 10, fontSize: '0.78rem', color: '#444', lineHeight: 1.5,
                        }}>{d}</div>
                      ))}
                    </div>
                  </Section>
                )}

                <Section title="Built By">
                  <div style={{ fontSize: '0.82rem', color: '#3F5A40', fontWeight: 600 }}>
                    {fileInsight.contributor}
                  </div>
                </Section>
              </>
            );
          })()}

        </div>

        {/* Footer */}
        <div style={{
          padding: '0.75rem 1.25rem',
          borderTop: '1px solid var(--qp-beige, #E8DDD0)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.74rem',
          color: '#888',
          flexShrink: 0,
          background: '#FAFAFA',
        }}>
          <span>DevLens · The Schrute Logistics</span>
          <button
            onClick={() => setActiveEntry(null)}
            style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: '0.78rem' }}
          >
            Close (Esc)
          </button>
        </div>
      </div>
    </>
  );
}
