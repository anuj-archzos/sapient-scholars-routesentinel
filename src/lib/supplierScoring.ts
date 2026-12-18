/**
 * Supplier Scorecard — scoring engine (Checkpoint 3).
 *
 * Pure functions only: no database access, so the methodology is easy to audit.
 *
 * Score (0–100) = weighted blend of four components, each 0–100:
 *   On-time delivery   35%  on_time / (delivered + overdue_open)
 *   Fill rate          25%  Σ min(received, ordered) / Σ ordered   (delivered orders)
 *   Quality            20%  1 − Σ rejected / Σ received
 *   Lead-time consistency 20%  1 − stddev(actual lead time) / quoted lead time
 *
 * Small samples are shrunk toward a neutral prior so one lucky delivery
 * cannot make a supplier look "Trusted":
 *   adjusted = (n × raw + K × PRIOR) / (n + K),  K = 3, PRIOR = 60
 */
import type {
  Supplier, SupplierDelivery, SupplierMetrics, ScoreComponent, SupplierScorecard,
  ReliabilityTier, Confidence, MonthlyPoint,
} from '@/types/supplier';

export const WEIGHTS = { on_time: 0.35, fill: 0.25, quality: 0.2, consistency: 0.2 } as const;
export const SHRINK_K = 3;
export const SHRINK_PRIOR = 60;

const DAY = 86400000;

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function toUTC(d: string): number {
  const [y, m, dd] = d.slice(0, 10).split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, dd || 1);
}

export function dayDiff(from: string, to: string): number {
  return Math.round((toUTC(to) - toUTC(from)) / DAY);
}

function mean(xs: number[]): number | null {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

function stddev(xs: number[]): number | null {
  if (xs.length < 2) return xs.length === 1 ? 0 : null;
  const m = mean(xs)!;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
}

const round = (n: number | null, d = 1) => (n === null ? null : Math.round(n * 10 ** d) / 10 ** d);

export function computeMetrics(
  deliveries: SupplierDelivery[],
  quotedLeadTime: number | null,
  today = todayISO(),
): SupplierMetrics {
  const active = deliveries.filter(d => d.status !== 'cancelled');
  const delivered = active.filter(d => d.status === 'delivered' && d.delivered_date);
  const open = active.filter(d => d.status === 'open');
  const overdue = open.filter(d => d.promised_date < today);

  const onTime = delivered.filter(d => (d.delivered_date as string) <= d.promised_date);
  const late = delivered.filter(d => (d.delivered_date as string) > d.promised_date);
  const delays = late.map(d => dayDiff(d.promised_date, d.delivered_date as string));
  const leads = delivered.map(d => dayDiff(d.order_date, d.delivered_date as string));
  // Deviation from each order's own promise window (+ = late, − = early)
  const deviations = delivered.map(d => dayDiff(d.promised_date, d.delivered_date as string));

  const unitsOrdered = delivered.reduce((s, d) => s + Number(d.quantity_ordered), 0);
  const unitsReceivedCapped = delivered.reduce((s, d) => s + Math.min(Number(d.quantity_received), Number(d.quantity_ordered)), 0);
  const unitsReceived = delivered.reduce((s, d) => s + Number(d.quantity_received), 0);
  const unitsRejected = delivered.reduce((s, d) => s + Number(d.quantity_rejected), 0);
  const complete = delivered.filter(d => Number(d.quantity_received) >= Number(d.quantity_ordered)).length;

  const otdDenominator = delivered.length + overdue.length;

  return {
    orders_total: active.length,
    orders_delivered: delivered.length,
    orders_open: open.length,
    orders_overdue: overdue.length,
    on_time_count: onTime.length,
    late_count: late.length,
    on_time_rate: otdDenominator ? onTime.length / otdDenominator : null,
    avg_delay_days: round(mean(delays)),
    avg_lead_time_days: round(mean(leads)),
    quoted_lead_time_days: quotedLeadTime,
    lead_time_stddev: round(stddev(deviations)),
    avg_lead_overrun_days: round(mean(deviations)),
    units_ordered: unitsOrdered,
    units_received: unitsReceived,
    units_rejected: unitsRejected,
    fill_rate: unitsOrdered ? unitsReceivedCapped / unitsOrdered : null,
    quality_rate: unitsReceived ? 1 - unitsRejected / unitsReceived : null,
    complete_order_rate: delivered.length ? complete / delivered.length : null,
    seed_orders: active.filter(d => d.source === 'seed').length,
    recorded_orders: active.filter(d => d.source === 'recorded').length,
  };
}

export function computeComponents(m: SupplierMetrics): ScoreComponent[] {
  const pct = (v: number | null) => (v === null ? null : Math.max(0, Math.min(100, v * 100)));
  let consistency: number | null = null;
  if (m.lead_time_stddev !== null && m.quoted_lead_time_days) {
    consistency = pct(1 - m.lead_time_stddev / Math.max(1, m.quoted_lead_time_days));
  }
  return [
    { key: 'on_time', label: 'On-time delivery', weight: WEIGHTS.on_time, value: pct(m.on_time_rate) },
    { key: 'fill', label: 'Fill rate', weight: WEIGHTS.fill, value: pct(m.fill_rate) },
    { key: 'quality', label: 'Quality (accepted units)', weight: WEIGHTS.quality, value: pct(m.quality_rate) },
    { key: 'consistency', label: 'Lead-time consistency', weight: WEIGHTS.consistency, value: consistency },
  ];
}

/** Weighted mean of the available components (weights re-normalised). */
export function rawScore(components: ScoreComponent[]): number | null {
  const avail = components.filter(c => c.value !== null);
  if (!avail.length) return null;
  const w = avail.reduce((s, c) => s + c.weight, 0);
  return avail.reduce((s, c) => s + (c.value as number) * c.weight, 0) / w;
}

export function shrink(raw: number, n: number): number {
  return (n * raw + SHRINK_K * SHRINK_PRIOR) / (n + SHRINK_K);
}

export function tierFor(score: number | null): { tier: ReliabilityTier; label: string } {
  if (score === null) return { tier: 'N', label: 'Not yet rated' };
  if (score >= 85) return { tier: 'A', label: 'Trusted' };
  if (score >= 70) return { tier: 'B', label: 'Reliable' };
  if (score >= 55) return { tier: 'C', label: 'Watch list' };
  return { tier: 'D', label: 'At risk' };
}

export function confidenceFor(n: number): Confidence {
  if (n >= 12) return 'high';
  if (n >= 6) return 'medium';
  if (n >= 1) return 'low';
  return 'none';
}

const pctStr = (v: number | null) => (v === null ? 'n/a' : `${Math.round(v * 100)}%`);

function explain(m: SupplierMetrics, comps: ScoreComponent[]): { strengths: string[]; concerns: string[] } {
  const strengths: string[] = [];
  const concerns: string[] = [];
  const n = m.orders_delivered;
  if (n === 0) {
    concerns.push('No completed deliveries yet — reliability cannot be assessed.');
    return { strengths, concerns };
  }
  if (m.on_time_rate !== null) {
    if (m.on_time_rate >= 0.9) strengths.push(`Delivered on time ${pctStr(m.on_time_rate)} of the time (${m.on_time_count}/${n + m.orders_overdue}).`);
    else if (m.on_time_rate < 0.75) concerns.push(`Only ${pctStr(m.on_time_rate)} on time — ${m.late_count} late deliveries${m.avg_delay_days ? `, averaging ${m.avg_delay_days} days late` : ''}.`);
  }
  if (m.orders_overdue > 0) concerns.push(`${m.orders_overdue} open purchase order${m.orders_overdue > 1 ? 's are' : ' is'} already past the promised date.`);
  if (m.fill_rate !== null) {
    if (m.fill_rate >= 0.98) strengths.push(`Ships complete orders — fill rate ${pctStr(m.fill_rate)}.`);
    else if (m.fill_rate < 0.93) concerns.push(`Short-ships orders — only ${pctStr(m.fill_rate)} of ordered units arrived (${m.units_ordered - Math.round(m.fill_rate * m.units_ordered)} units missing).`);
  }
  if (m.quality_rate !== null) {
    if (m.quality_rate >= 0.99) strengths.push(`Excellent quality — ${pctStr(1 - m.quality_rate)} of received units rejected.`);
    else if (m.quality_rate < 0.96) concerns.push(`Quality issues — ${m.units_rejected} units rejected at receiving (${pctStr(1 - m.quality_rate)}).`);
  }
  const cons = comps.find(c => c.key === 'consistency')?.value ?? null;
  if (cons !== null && m.lead_time_stddev !== null) {
    if (cons >= 85) strengths.push(`Predictable lead time — actual ${m.avg_lead_time_days}d vs quoted ${m.quoted_lead_time_days}d (±${m.lead_time_stddev}d).`);
    else if (cons < 65) concerns.push(`Unpredictable lead time — varies by ±${m.lead_time_stddev}d against a ${m.quoted_lead_time_days}d quote.`);
  }
  if (m.avg_lead_overrun_days !== null && m.avg_lead_overrun_days >= 1.5) {
    concerns.push(`Deliveries arrive on average ${m.avg_lead_overrun_days} days after the promised date — plan restocks earlier.`);
  }
  if (n < 6) concerns.push(`Only ${n} completed deliveries — score is provisional and pulled toward neutral.`);
  return { strengths, concerns };
}

function verdictFor(tier: ReliabilityTier, name: string): string {
  switch (tier) {
    case 'A': return `${name} is a trusted supplier — safe to use as primary source and for urgent restocks.`;
    case 'B': return `${name} is reliable — suitable for routine orders; keep normal safety stock.`;
    case 'C': return `${name} is on the watch list — order earlier than quoted and keep an alternative supplier ready.`;
    case 'D': return `${name} is at risk — avoid for critical restocks and escalate a supplier review.`;
    default: return `${name} has no completed deliveries yet — treat as unproven.`;
  }
}

function scoreOf(deliveries: SupplierDelivery[], quoted: number | null, today: string): number | null {
  const m = computeMetrics(deliveries, quoted, today);
  return m.orders_delivered === 0 ? null : rawScore(computeComponents(m));
}

export function buildScorecard(
  supplier: Supplier,
  deliveries: SupplierDelivery[],
  quotedLeadTime: number | null,
  today = todayISO(),
): SupplierScorecard {
  const metrics = computeMetrics(deliveries, quotedLeadTime, today);
  const components = computeComponents(metrics);
  const raw = rawScore(components);
  const n = metrics.orders_delivered;
  const score = raw === null || n === 0 ? null : Math.round(shrink(raw, n) * 10) / 10;
  const { tier, label } = tierFor(score);

  // Trend: orders placed in the last 90 days vs the 90 days before that
  const cut1 = new Date(toUTC(today) - 90 * DAY).toISOString().slice(0, 10);
  const cut2 = new Date(toUTC(today) - 180 * DAY).toISOString().slice(0, 10);
  const recent = deliveries.filter(d => d.order_date >= cut1);
  const prior = deliveries.filter(d => d.order_date >= cut2 && d.order_date < cut1);
  const rDelivered = recent.filter(d => d.status === 'delivered').length;
  const pDelivered = prior.filter(d => d.status === 'delivered').length;
  let trend: number | null = null;
  if (rDelivered >= 2 && pDelivered >= 2) {
    const a = scoreOf(recent, quotedLeadTime, today);
    const b = scoreOf(prior, quotedLeadTime, today);
    if (a !== null && b !== null) trend = Math.round((a - b) * 10) / 10;
  }

  const { strengths, concerns } = explain(metrics, components);
  return {
    supplier, metrics, components, score, tier, tier_label: label,
    confidence: confidenceFor(n), trend, strengths, concerns,
    verdict: verdictFor(tier, supplier.name),
  };
}

export function monthlyHistory(deliveries: SupplierDelivery[], months = 6, today = todayISO()): MonthlyPoint[] {
  const out: MonthlyPoint[] = [];
  const t = new Date(toUTC(today));
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() - i, 1));
    const key = d.toISOString().slice(0, 7);
    const rows = deliveries.filter(x => x.status === 'delivered' && x.delivered_date && x.delivered_date.slice(0, 7) === key);
    const ordered = rows.reduce((s, r) => s + Number(r.quantity_ordered), 0);
    const recv = rows.reduce((s, r) => s + Math.min(Number(r.quantity_received), Number(r.quantity_ordered)), 0);
    out.push({
      month: key,
      delivered: rows.length,
      on_time_rate: rows.length ? rows.filter(r => (r.delivered_date as string) <= r.promised_date).length / rows.length : null,
      fill_rate: ordered ? recv / ordered : null,
    });
  }
  return out;
}

/** Lead time to plan with: quoted + the supplier's average overrun (never less than quoted). */
export function effectiveLeadTime(quoted: number, m: SupplierMetrics): number {
  if (m.avg_lead_overrun_days === null) return quoted;
  const overrun = Math.max(0, m.avg_lead_overrun_days);
  return Math.round((quoted + overrun) * 10) / 10;
}
