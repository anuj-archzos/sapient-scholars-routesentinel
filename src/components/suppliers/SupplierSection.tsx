'use client';

import { useState, useEffect, useCallback } from 'react';
import type { SupplierScorecard } from '@/types/supplier';
import { ScoreRing, TierPill, ConfidenceChip, SourceBadge, MetricBar, scoreColor, btn } from './ui';
import SupplierDetailDrawer from './SupplierDetailDrawer';

type SortKey = 'score' | 'name' | 'on_time' | 'fill' | 'orders';

function SortBtn({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      padding: '4px 10px', fontSize: 12, border: 'none', borderRadius: 5, cursor: 'pointer',
      background: active ? 'var(--qp-green-dark)' : 'var(--qp-beige)',
      color: active ? '#fff' : 'var(--qp-charcoal)',
      fontWeight: active ? 700 : 400,
    }}>
      {label}
    </button>
  );
}

function LabeledBar({ label, value100 }: { label: string; value100: number }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--qp-charcoal-2)', marginBottom: 2 }}>
        <span>{label}</span>
        <span style={{ fontWeight: 600, color: scoreColor(value100) }}>{value100.toFixed(0)}%</span>
      </div>
      <MetricBar value={value100} />
    </div>
  );
}

function ScoreCard({ card, rank, onClick }: { card: SupplierScorecard; rank: number; onClick: () => void }) {
  const total = card.metrics.on_time_count + card.metrics.late_count;
  const onTime100 = card.metrics.on_time_rate !== null
    ? card.metrics.on_time_rate * 100
    : (total > 0 ? (card.metrics.on_time_count / total) * 100 : 0);
  const fill100 = (card.metrics.fill_rate ?? 0) * 100;
  const quality100 = card.metrics.quality_rate !== null
    ? card.metrics.quality_rate * 100
    : (card.metrics.units_received > 0 ? (1 - card.metrics.units_rejected / card.metrics.units_received) * 100 : 0);

  return (
    <div
      onClick={onClick}
      style={{
        background: '#fff',
        border: '1px solid var(--qp-beige-2)',
        borderRadius: 10,
        padding: '1.1rem 1.2rem',
        cursor: 'pointer',
        transition: 'box-shadow 0.15s, border-color 0.15s',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(63,90,64,0.14)';
        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--qp-green-dark)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--qp-beige-2)';
      }}
    >
      {/* Top row: rank + name + tier + score ring */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--qp-charcoal-2)', minWidth: 20 }}>#{rank}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--qp-charcoal)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {card.supplier.name}
          </div>
          <div style={{ display: 'flex', gap: 5, marginTop: 4, flexWrap: 'wrap', alignItems: 'center' }}>
            <TierPill tier={card.tier} />
            <ConfidenceChip confidence={card.confidence} n={card.metrics.orders_delivered} />
            {card.supplier.source === 'seed' && <SourceBadge source="seed" />}
            <span style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>{card.supplier.city}</span>
          </div>
        </div>
        <ScoreRing score={card.score} size={56} stroke={6} />
      </div>

      {/* Metrics bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <LabeledBar label="On-time" value100={onTime100} />
        <LabeledBar label="Fill rate" value100={fill100} />
        <LabeledBar label="Quality" value100={quality100} />
      </div>

      {/* Footer: orders + verdict snippet */}
      <div style={{ borderTop: '1px solid var(--qp-beige)', paddingTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <span style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>
          {card.metrics.orders_total} orders · {card.metrics.orders_delivered} delivered
          {card.metrics.orders_overdue > 0 && (
            <span style={{ color: '#B5523B', fontWeight: 600 }}> · {card.metrics.orders_overdue} overdue</span>
          )}
        </span>
        <span style={{ fontSize: 10, color: 'var(--qp-green-dark)', fontStyle: 'italic', textAlign: 'right', maxWidth: 140, lineHeight: 1.3 }}>
          {card.verdict.length > 60 ? card.verdict.slice(0, 57) + '…' : card.verdict}
        </span>
      </div>
    </div>
  );
}

export default function SupplierSection() {
  const [scorecards, setScorecards] = useState<SupplierScorecard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [provenance, setProvenance] = useState<{ seed_orders: number; recorded_orders: number } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/suppliers');
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      const data = await res.json();
      setScorecards(data.scorecards ?? []);
      setProvenance(data.provenance ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const sorted = [...scorecards]
    .filter(c => tierFilter === 'all' || c.tier === tierFilter)
    .sort((a, b) => {
      if (sortKey === 'score') return (b.score ?? -1) - (a.score ?? -1);
      if (sortKey === 'name') return a.supplier.name.localeCompare(b.supplier.name);
      if (sortKey === 'on_time') return (b.metrics.on_time_count / Math.max(1, b.metrics.on_time_count + b.metrics.late_count)) - (a.metrics.on_time_count / Math.max(1, a.metrics.on_time_count + a.metrics.late_count));
      if (sortKey === 'fill') return (b.metrics.fill_rate ?? 0) - (a.metrics.fill_rate ?? 0);
      if (sortKey === 'orders') return b.metrics.orders_total - a.metrics.orders_total;
      return 0;
    });

  const tierCounts = scorecards.reduce<Record<string, number>>((acc, c) => {
    acc[c.tier] = (acc[c.tier] ?? 0) + 1;
    return acc;
  }, {});

  const ratedCards = scorecards.filter(c => c.score !== null);
  const avgScore = ratedCards.length
    ? Math.round(ratedCards.reduce((s, c) => s + (c.score ?? 0), 0) / ratedCards.length)
    : null;

  return (
    <div>
      {/* Header card */}
      <div className="qp-card overflow-hidden mb-6">
        <div style={{ background: 'var(--qp-green-dark)', padding: '2rem', color: 'white' }}>
          <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 24, marginBottom: 4 }}>
            Supplier Scorecard — Procurement Intelligence
          </h2>
          <p style={{ fontSize: 13, opacity: 0.8 }}>
            Quillmont Paper Co. · Checkpoint 3 · Reliability scoring with on-time delivery, fill rate, quality and lead-time consistency
          </p>
        </div>
      </div>

      {/* KPI summary */}
      {!loading && scorecards.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Suppliers', value: scorecards.length, color: 'var(--qp-charcoal)' },
            { label: 'Avg Score', value: avgScore !== null ? `${avgScore}/100` : '—', color: avgScore !== null ? scoreColor(avgScore) : '#B8A99A' },
            { label: 'Trusted (A)', value: tierCounts['A'] ?? 0, color: '#5E7D5A' },
            { label: 'At Risk (D)', value: tierCounts['D'] ?? 0, color: '#B5523B' },
            { label: 'Not Rated', value: tierCounts['N'] ?? 0, color: '#B8A99A' },
          ].map(k => (
            <div key={k.label} className="qp-card" style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: k.color }}>{k.value}</div>
              <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>{k.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Controls */}
      {!loading && scorecards.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', marginRight: 4 }}>Sort:</span>
          {(['score', 'name', 'on_time', 'fill', 'orders'] as SortKey[]).map(k => (
            <SortBtn key={k} label={k === 'on_time' ? 'On-time' : k === 'fill' ? 'Fill rate' : k.charAt(0).toUpperCase() + k.slice(1)} active={sortKey === k} onClick={() => setSortKey(k)} />
          ))}
          <span style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', marginLeft: 8, marginRight: 4 }}>Tier:</span>
          {(['all', 'A', 'B', 'C', 'D', 'N'] as const).map(t => (
            <SortBtn key={t} label={t === 'all' ? 'All' : t} active={tierFilter === t} onClick={() => setTierFilter(t)} />
          ))}
          <button onClick={load} style={{ ...btn.ghost, marginLeft: 'auto', fontSize: 12 }}>↻ Refresh</button>
        </div>
      )}

      {/* Data provenance notice */}
      {provenance && (
        <div style={{ background: '#FEF9EE', border: '1px solid #F5E09A', borderRadius: 7, padding: '0.6rem 1rem', marginBottom: '1rem', fontSize: 12, color: '#78580A', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>ℹ</span>
          <span>
            <strong>{provenance.seed_orders}</strong> demonstration deliveries (marked <strong>DEMO</strong>) · <strong>{provenance.recorded_orders}</strong> live-recorded deliveries.
            Scores reflect all data equally — seed data is clearly labelled in the detail view.
          </span>
        </div>
      )}

      {/* Loading / error */}
      {loading && (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--qp-charcoal-2)', fontSize: 14 }}>
          Loading supplier scorecards…
        </div>
      )}
      {error && (
        <div style={{ padding: '2rem', background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 8, color: '#991B1B', fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* Scorecard grid */}
      {!loading && !error && sorted.length === 0 && (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--qp-charcoal-2)', fontSize: 14 }}>
          No suppliers match the current filter.
        </div>
      )}
      {!loading && !error && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {sorted.map((card, i) => (
            <ScoreCard key={card.supplier.id} card={card} rank={i + 1} onClick={() => setSelectedId(card.supplier.id)} />
          ))}
        </div>
      )}

      {/* Detail drawer */}
      {selectedId && (
        <SupplierDetailDrawer
          supplierId={selectedId}
          onClose={() => setSelectedId(null)}
          onReceive={() => { load(); }}
          canRecord={false}
        />
      )}
    </div>
  );
}
