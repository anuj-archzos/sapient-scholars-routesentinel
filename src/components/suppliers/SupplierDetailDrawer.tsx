'use client';

import { useEffect, useState } from 'react';
import type { SupplierDetail, MonthlyPoint } from '@/types/supplier';
import { ScoreRing, TierPill, ConfidenceChip, SourceBadge, MetricBar, TrendBadge, pct, scoreColor, btn } from './ui';

function HistoryChart({ history }: { history: MonthlyPoint[] }) {
  const W = 520, H = 170, pad = { l: 34, r: 10, t: 12, b: 28 };
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const bw = iw / history.length;
  const y = (v: number) => pad.t + ih - v * ih;
  const fillPts = history
    .map((h, i) => (h.fill_rate === null ? null : `${pad.l + i * bw + bw / 2},${y(h.fill_rate)}`))
    .filter(Boolean)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label="Monthly on-time and fill rate">
      {[0, 0.5, 1].map(g => (
        <g key={g}>
          <line x1={pad.l} x2={W - pad.r} y1={y(g)} y2={y(g)} stroke="#E8DFCE" strokeDasharray={g === 0 ? '' : '3 3'} />
          <text x={pad.l - 6} y={y(g) + 3} fontSize="9" textAnchor="end" fill="#4A4A48">{g * 100}%</text>
        </g>
      ))}
      {history.map((h, i) => {
        const x = pad.l + i * bw + bw * 0.2;
        const v = h.on_time_rate ?? 0;
        const label = new Date(`${h.month}-01T00:00:00Z`).toLocaleString('en', { month: 'short', timeZone: 'UTC' });
        return (
          <g key={h.month}>
            {h.on_time_rate !== null ? (
              <rect x={x} y={y(v)} width={bw * 0.6} height={ih * v} rx="3" fill={scoreColor(v * 100)} opacity="0.85">
                <title>{`${label}: ${Math.round(v * 100)}% on time (${h.delivered} deliveries)`}</title>
              </rect>
            ) : (
              <text x={x + bw * 0.3} y={y(0) - 4} fontSize="8" textAnchor="middle" fill="#B8A99A">no data</text>
            )}
            <text x={x + bw * 0.3} y={H - 14} fontSize="9.5" textAnchor="middle" fill="#2B2B2B">{label}</text>
            <text x={x + bw * 0.3} y={H - 3} fontSize="8" textAnchor="middle" fill="#4A4A48">n={h.delivered}</text>
          </g>
        );
      })}
      {fillPts && <polyline points={fillPts} fill="none" stroke="#3F5A40" strokeWidth="2" strokeDasharray="5 3" />}
      {history.map((h, i) => h.fill_rate === null ? null : (
        <circle key={h.month} cx={pad.l + i * bw + bw / 2} cy={y(h.fill_rate)} r="3" fill="#3F5A40">
          <title>{`Fill rate ${Math.round(h.fill_rate * 100)}%`}</title>
        </circle>
      ))}
    </svg>
  );
}

export default function SupplierDetailDrawer({ supplierId, onClose, onReceive, canRecord }: {
  supplierId: string; onClose: () => void; onReceive: (deliveryId: string) => void; canRecord: boolean;
}) {
  const [d, setD] = useState<SupplierDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/suppliers/${supplierId}`)
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error ?? 'Failed'); return j; })
      .then(j => { if (alive) setD(j); })
      .catch(e => { if (alive) setError(String(e.message ?? e)); });
    return () => { alive = false; };
  }, [supplierId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const m = d?.metrics;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(26,43,26,0.45)', display: 'flex', justifyContent: 'flex-end' }} onClick={onClose}>
      <aside onClick={e => e.stopPropagation()} className="qp-card"
        style={{ width: 'min(760px, 100%)', height: '100%', overflowY: 'auto', borderRadius: 0, background: 'var(--qp-paper)', animation: 'slideIn 0.25s ease' }}>
        <style>{`@keyframes slideIn { from { transform: translateX(40px); opacity: 0 } to { transform: none; opacity: 1 } }`}</style>
        <div style={{ background: 'var(--qp-green-dark)', color: 'white', padding: '1.1rem 1.4rem', position: 'sticky', top: 0, zIndex: 2, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10.5, letterSpacing: '0.12em', opacity: 0.7 }}>SUPPLIER FILE {d ? `· ${d.supplier.code}` : ''}</div>
            <div style={{ fontFamily: 'var(--qp-font-display)', fontSize: 21, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d?.supplier.name ?? 'Loading…'}</div>
          </div>
          <button onClick={onClose} aria-label="Close" style={{ background: 'rgba(255,255,255,0.12)', border: 'none', color: 'white', borderRadius: 6, width: 32, height: 32, cursor: 'pointer', fontSize: 18 }}>×</button>
        </div>

        {error && <div style={{ padding: '2rem', color: 'var(--qp-red)' }}>{error}</div>}
        {!d && !error && <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--qp-charcoal-2)' }}>Pulling the supplier file…</div>}

        {d && m && (
          <div style={{ padding: '1.2rem 1.4rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Verdict */}
            <div className="qp-card" style={{ padding: '1rem', display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <ScoreRing score={d.score} size={92} stroke={9} />
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 6 }}>
                  <TierPill tier={d.tier} large />
                  {d.rank && <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--qp-charcoal-2)' }}>Rank #{d.rank}</span>}
                  <ConfidenceChip confidence={d.confidence} n={m.orders_delivered} />
                  <TrendBadge trend={d.trend} />
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--qp-charcoal)', lineHeight: 1.5, margin: 0 }}>{d.verdict}</p>
              </div>
            </div>

            {/* Why */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
              <div className="qp-card" style={{ padding: '0.9rem 1rem', borderLeft: '4px solid #5E7D5A' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#3F5A40', letterSpacing: '0.08em', marginBottom: 6 }}>WHY WE TRUST THEM</div>
                {d.strengths.length === 0 ? <p style={{ fontSize: 12.5, color: 'var(--qp-charcoal-2)', margin: 0 }}>No standout strengths yet.</p> : (
                  <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5, lineHeight: 1.55 }}>{d.strengths.map(s => <li key={s}>{s}</li>)}</ul>
                )}
              </div>
              <div className="qp-card" style={{ padding: '0.9rem 1rem', borderLeft: '4px solid #B5523B' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#B5523B', letterSpacing: '0.08em', marginBottom: 6 }}>WHAT TO WATCH</div>
                {d.concerns.length === 0 ? <p style={{ fontSize: 12.5, color: 'var(--qp-charcoal-2)', margin: 0 }}>No concerns on record.</p> : (
                  <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5, lineHeight: 1.55 }}>{d.concerns.map(s => <li key={s}>{s}</li>)}</ul>
                )}
              </div>
            </div>

            {/* Score breakdown */}
            <div className="qp-card" style={{ padding: '1rem' }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, margin: '0 0 10px' }}>Score breakdown</h4>
              {d.components.map(c => (
                <div key={c.key} style={{ display: 'grid', gridTemplateColumns: '170px 1fr 60px 70px', gap: 10, alignItems: 'center', marginBottom: 8, fontSize: 12.5 }}>
                  <span>{c.label} <span style={{ color: 'var(--qp-charcoal-2)', fontSize: 11 }}>×{Math.round(c.weight * 100)}%</span></span>
                  <MetricBar value={c.value} />
                  <span style={{ textAlign: 'right', fontWeight: 700 }}>{c.value === null ? '—' : Math.round(c.value)}</span>
                  <span style={{ textAlign: 'right', fontSize: 11, color: 'var(--qp-charcoal-2)' }}>{c.value === null ? '' : `+${(c.value * c.weight).toFixed(1)} pts`}</span>
                </div>
              ))}
              {m.orders_delivered > 0 && m.orders_delivered < 12 && (
                <p style={{ fontSize: 11.5, color: 'var(--qp-charcoal-2)', margin: '6px 0 0' }}>
                  Raw score is blended toward a neutral 60 because only {m.orders_delivered} deliveries are on record (n / (n + 3) weighting).
                </p>
              )}
            </div>

            {/* Performance numbers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.6rem' }}>
              {[
                { k: 'On time', v: `${m.on_time_count}/${m.orders_delivered + m.orders_overdue}`, s: pct(m.on_time_rate) },
                { k: 'Late', v: String(m.late_count), s: m.avg_delay_days ? `avg ${m.avg_delay_days}d late` : 'none' },
                { k: 'Fill rate', v: pct(m.fill_rate, 1), s: `${m.units_received.toLocaleString()} / ${m.units_ordered.toLocaleString()} units` },
                { k: 'Rejected', v: m.units_rejected.toLocaleString(), s: m.quality_rate === null ? '—' : `${pct(1 - m.quality_rate, 1)} of received` },
                { k: 'Lead time', v: m.avg_lead_time_days === null ? '—' : `${m.avg_lead_time_days}d`, s: `quoted ${m.quoted_lead_time_days ?? '—'}d · ±${m.lead_time_stddev ?? '—'}d` },
                { k: 'Open POs', v: String(m.orders_open), s: m.orders_overdue ? `${m.orders_overdue} overdue` : 'none overdue' },
              ].map(x => (
                <div key={x.k} className="qp-card" style={{ padding: '0.7rem' }}>
                  <div style={{ fontSize: 10.5, color: 'var(--qp-charcoal-2)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{x.k}</div>
                  <div style={{ fontSize: 19, fontWeight: 800, color: 'var(--qp-charcoal)' }}>{x.v}</div>
                  <div style={{ fontSize: 11, color: x.k === 'Open POs' && m.orders_overdue ? 'var(--qp-red)' : 'var(--qp-charcoal-2)' }}>{x.s}</div>
                </div>
              ))}
            </div>

            {/* History */}
            <div className="qp-card" style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
                <h4 style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>6-month delivery history</h4>
                <span style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>bars = on-time % · dashed line = fill rate</span>
              </div>
              <HistoryChart history={d.history} />
            </div>

            {/* Profile */}
            <div className="qp-card" style={{ padding: '1rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.5rem 1.2rem', fontSize: 12.5 }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, margin: 0, gridColumn: '1/-1', display: 'flex', gap: 8, alignItems: 'center' }}>Supplier profile <SourceBadge source={d.supplier.source} /></h4>
              {[
                ['Contact', d.supplier.contact_name], ['Email', d.supplier.contact_email], ['Phone', d.supplier.phone],
                ['Location', d.supplier.city], ['Payment terms', d.supplier.payment_terms], ['Contract lead time', `${d.supplier.contract_lead_time_days} days`],
                ['Categories', d.supplier.categories],
              ].map(([k, v]) => (
                <div key={k}><span style={{ color: 'var(--qp-charcoal-2)' }}>{k}: </span><strong style={{ fontWeight: 600 }}>{v || '—'}</strong></div>
              ))}
              {d.supplier.notes && <div style={{ gridColumn: '1/-1', fontStyle: 'italic', color: 'var(--qp-charcoal-2)' }}>“{d.supplier.notes}”</div>}
            </div>

            {/* Products */}
            <div className="qp-card" style={{ overflow: 'auto' }}>
              <div style={{ padding: '0.7rem 1rem', fontSize: 13, fontWeight: 700 }}>Products supplied</div>
              <table style={{ width: '100%', fontSize: 12.5, borderCollapse: 'collapse', minWidth: 420 }}>
                <thead><tr style={{ background: 'var(--qp-green-wash)', color: 'var(--qp-green-dark)', fontSize: 10.5, textTransform: 'uppercase' }}>
                  <th style={{ textAlign: 'left', padding: '6px 1rem' }}>Product</th><th style={{ textAlign: 'right', padding: 6 }}>Unit price</th>
                  <th style={{ textAlign: 'right', padding: 6 }}>Quoted lead</th><th style={{ textAlign: 'center', padding: 6 }}>Role</th>
                </tr></thead>
                <tbody>{d.products.map(p => (
                  <tr key={p.product_id} style={{ borderBottom: '1px solid var(--qp-beige)' }}>
                    <td style={{ padding: '6px 1rem' }}>{p.product_name} <span style={{ fontFamily: 'var(--qp-font-mono)', fontSize: 11, color: 'var(--qp-charcoal-2)' }}>{p.sku}</span></td>
                    <td style={{ textAlign: 'right', padding: 6 }}>${Number(p.unit_price).toFixed(2)}</td>
                    <td style={{ textAlign: 'right', padding: 6 }}>{p.quoted_lead_time_days}d</td>
                    <td style={{ textAlign: 'center', padding: 6 }}>{p.is_primary ? <strong style={{ color: 'var(--qp-green-dark)' }}>Primary</strong> : 'Backup'}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>

            {/* Deliveries */}
            <div className="qp-card" style={{ overflow: 'auto' }}>
              <div style={{ padding: '0.7rem 1rem', fontSize: 13, fontWeight: 700 }}>Purchase orders &amp; deliveries ({d.deliveries.length})</div>
              <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse', minWidth: 600 }}>
                <thead><tr style={{ background: 'var(--qp-green-wash)', color: 'var(--qp-green-dark)', fontSize: 10.5, textTransform: 'uppercase' }}>
                  <th style={{ textAlign: 'left', padding: '6px 1rem' }}>PO</th><th style={{ textAlign: 'left', padding: 6 }}>Product</th>
                  <th style={{ textAlign: 'right', padding: 6 }}>Recv / Ord</th><th style={{ textAlign: 'right', padding: 6 }}>Promised</th>
                  <th style={{ textAlign: 'right', padding: 6 }}>Variance</th><th style={{ padding: 6 }}></th>
                </tr></thead>
                <tbody>{d.deliveries.slice(0, 40).map(x => {
                  const variance = x.delivered_date ? Math.round((Date.parse(x.delivered_date) - Date.parse(x.promised_date)) / 86400000) : null;
                  return (
                    <tr key={x.id} style={{ borderBottom: '1px solid var(--qp-beige)' }}>
                      <td style={{ padding: '6px 1rem', fontFamily: 'var(--qp-font-mono)', fontSize: 11 }}>{x.po_number}</td>
                      <td style={{ padding: 6 }}>{x.product_name}</td>
                      <td style={{ padding: 6, textAlign: 'right', color: x.status === 'delivered' && x.quantity_received < x.quantity_ordered ? 'var(--qp-red)' : undefined }}>
                        {x.status === 'delivered' ? `${x.quantity_received}/${x.quantity_ordered}` : `—/${x.quantity_ordered}`}
                        {x.quantity_rejected > 0 && <span style={{ color: 'var(--qp-red)', fontSize: 10.5 }}> ({x.quantity_rejected} rej)</span>}
                      </td>
                      <td style={{ padding: 6, textAlign: 'right' }}>{x.promised_date}</td>
                      <td style={{ padding: 6, textAlign: 'right', fontWeight: 700, color: variance === null ? 'var(--qp-charcoal-2)' : variance > 0 ? 'var(--qp-red)' : 'var(--qp-green)' }}>
                        {variance === null ? (x.status === 'open' ? 'open' : x.status) : variance > 0 ? `+${variance}d late` : variance === 0 ? 'on day' : `${variance}d early`}
                      </td>
                      <td style={{ padding: 6, textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <SourceBadge source={x.source} />
                        {x.status === 'open' && canRecord && (
                          <button onClick={() => onReceive(x.id)} style={{ ...btn.primary, padding: '2px 8px', fontSize: 11, marginLeft: 6 }}>Receive</button>
                        )}
                      </td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
