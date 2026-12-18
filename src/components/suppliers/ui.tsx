'use client';

import type { CSSProperties } from 'react';
import type { ReliabilityTier, Confidence, DataSource } from '@/types/supplier';

export const TIER_STYLE: Record<ReliabilityTier, { bg: string; fg: string; label: string }> = {
  A: { bg: '#5E7D5A', fg: '#fff', label: 'Trusted' },
  B: { bg: '#4A6A85', fg: '#fff', label: 'Reliable' },
  C: { bg: '#D4A64A', fg: '#2B2B2B', label: 'Watch list' },
  D: { bg: '#B5523B', fg: '#fff', label: 'At risk' },
  N: { bg: '#B8A99A', fg: '#fff', label: 'Not rated' },
};

export function scoreColor(score: number | null): string {
  if (score === null) return '#B8A99A';
  if (score >= 85) return '#5E7D5A';
  if (score >= 70) return '#4A6A85';
  if (score >= 55) return '#D4A64A';
  return '#B5523B';
}

export const pct = (v: number | null, digits = 0) =>
  v === null || v === undefined ? '—' : `${(v * 100).toFixed(digits)}%`;

export function ScoreRing({ score, size = 76, stroke = 8 }: { score: number | null; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = score === null ? 0 : Math.max(0, Math.min(100, score));
  const color = scoreColor(score);
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }} aria-label={`Score ${score ?? 'not rated'}`}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--qp-beige-2)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (v / 100) * c}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: size * 0.28, fontWeight: 800, color, lineHeight: 1 }}>{score === null ? '—' : Math.round(score)}</span>
        <span style={{ fontSize: Math.max(8, size * 0.11), color: 'var(--qp-charcoal-2)', letterSpacing: '0.05em' }}>/100</span>
      </div>
    </div>
  );
}

export function TierPill({ tier, large = false }: { tier: ReliabilityTier; large?: boolean }) {
  const s = TIER_STYLE[tier];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, padding: large ? '3px 10px' : '2px 8px', borderRadius: 999,
      background: s.bg, color: s.fg, fontSize: large ? 12 : 10.5, fontWeight: 700, letterSpacing: '0.03em', whiteSpace: 'nowrap',
    }}>
      {tier !== 'N' && <span style={{ fontFamily: 'var(--qp-font-display)' }}>{tier}</span>}
      {s.label}
    </span>
  );
}

const CONF_TEXT: Record<Confidence, string> = {
  high: 'High confidence', medium: 'Medium confidence', low: 'Provisional', none: 'No data',
};

export function ConfidenceChip({ confidence, n }: { confidence: Confidence; n: number }) {
  const color = confidence === 'high' ? '#5E7D5A' : confidence === 'medium' ? '#4A6A85' : '#9A7428';
  return (
    <span title={`${n} completed deliveries analysed`} style={{
      fontSize: 10.5, padding: '2px 7px', borderRadius: 4, border: `1px solid ${color}55`, color, background: `${color}10`, whiteSpace: 'nowrap',
    }}>
      {CONF_TEXT[confidence]} · n={n}
    </span>
  );
}

export function SourceBadge({ source }: { source: DataSource }) {
  const seed = source === 'seed';
  return (
    <span title={seed ? 'Fictional demonstration data generated at database seed time' : 'Recorded by a user in this application'}
      style={{
        fontSize: 9.5, fontWeight: 700, letterSpacing: '0.06em', padding: '1px 6px', borderRadius: 3, whiteSpace: 'nowrap',
        background: seed ? '#F3EDE1' : '#D5E0CF', color: seed ? '#7A5233' : '#3F5A40',
        border: `1px solid ${seed ? '#C9A26B' : '#A8BFA0'}`,
      }}>
      {seed ? 'DEMO SEED' : 'RECORDED'}
    </span>
  );
}

export function MetricBar({ value, color, height = 6 }: { value: number | null; color?: string; height?: number }) {
  const v = value === null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <div style={{ height, background: 'var(--qp-beige-2)', borderRadius: height, overflow: 'hidden', width: '100%' }}>
      <div style={{ height: '100%', width: `${v}%`, background: color ?? scoreColor(value), borderRadius: height, transition: 'width 0.6s ease' }} />
    </div>
  );
}

export function TrendBadge({ trend }: { trend: number | null }) {
  if (trend === null) return <span style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }} title="Not enough deliveries in both 90-day windows">trend n/a</span>;
  const up = trend > 0.5, down = trend < -0.5;
  const color = up ? '#5E7D5A' : down ? '#B5523B' : 'var(--qp-charcoal-2)';
  return (
    <span style={{ fontSize: 11, fontWeight: 700, color }} title="Score of orders placed in the last 90 days vs the 90 days before">
      {up ? '▲' : down ? '▼' : '■'} {trend > 0 ? '+' : ''}{trend.toFixed(1)} <span style={{ fontWeight: 400 }}>90d</span>
    </span>
  );
}

export const btn = {
  primary: { padding: '6px 14px', fontSize: 12.5, fontWeight: 600, border: 'none', borderRadius: 6, background: 'var(--qp-green-dark)', color: 'white', cursor: 'pointer' } as CSSProperties,
  ghost: { padding: '6px 14px', fontSize: 12.5, border: '1px solid var(--qp-beige-2)', borderRadius: 6, background: 'white', color: 'var(--qp-charcoal)', cursor: 'pointer' } as CSSProperties,
};

export const inputStyle: CSSProperties = {
  width: '100%', padding: '7px 10px', fontSize: 13, border: '1px solid var(--qp-beige-2)', borderRadius: 6, background: 'white', color: 'var(--qp-charcoal)',
};
