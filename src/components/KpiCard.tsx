interface Props {
  value: number | string;
  label: string;
  sublabel?: string;
  icon?: string;
  color?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export default function KpiCard({ value, label, sublabel, icon, color = 'var(--qp-green)', trend }: Props) {
  return (
    <div className="qp-card" style={{ padding: '16px', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
      {icon && (
        <div style={{
          width: 44, height: 44, borderRadius: 10, flexShrink: 0,
          backgroundColor: `${color}18`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <img src={icon} alt="" style={{ width: 22, height: 22 }} />
        </div>
      )}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 26, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 12, color: 'var(--qp-charcoal)', fontWeight: 500, marginTop: 3 }}>{label}</div>
        {sublabel && <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', marginTop: 1 }}>{sublabel}</div>}
        {trend && (
          <div style={{ fontSize: 11, marginTop: 4, color: trend === 'up' ? 'var(--qp-green)' : trend === 'down' ? 'var(--qp-red)' : 'var(--qp-charcoal-2)' }}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trend}
          </div>
        )}
      </div>
    </div>
  );
}
