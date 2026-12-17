'use client';

interface Props {
  search: string;
  onSearchChange: (s: string) => void;
  statusFilter: string;
  onStatusChange: (s: string) => void;
  onClear: () => void;
  totalResults: number;
}

const QUICK_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'delayed', label: 'Delayed' },
];

const MORE_STATUSES = [
  { value: 'created', label: 'Created' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'packed', label: 'Packed' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'exception', label: 'Exception' },
];

export default function SearchFilterBar({ search, onSearchChange, statusFilter, onStatusChange, onClear, totalResults }: Props) {
  const hasFilters = search !== '' || statusFilter !== 'all';
  const isMoreStatus = MORE_STATUSES.some(s => s.value === statusFilter);

  return (
    <div className="qp-card" style={{ padding: '14px 16px', marginBottom: 16 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search input */}
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <img
            src="/assets/icons/clipboard.svg"
            alt=""
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, opacity: 0.4 }}
          />
          <input
            type="text"
            placeholder="Search by ID, product, origin or destination..."
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            style={{
              width: '100%', paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8,
              fontSize: 13, border: '1px solid var(--qp-beige-2)', borderRadius: 6,
              backgroundColor: 'var(--qp-beige)', outline: 'none', color: 'var(--qp-charcoal)',
            }}
          />
        </div>

        {/* Quick filter chips */}
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
          {QUICK_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => onStatusChange(f.value)}
              style={{
                padding: '5px 12px', fontSize: 11, borderRadius: 20, cursor: 'pointer',
                border: `1px solid ${statusFilter === f.value ? 'var(--qp-green)' : 'var(--qp-beige-2)'}`,
                backgroundColor: statusFilter === f.value ? 'var(--qp-green)' : 'white',
                color: statusFilter === f.value ? 'white' : 'var(--qp-charcoal-2)',
                fontWeight: statusFilter === f.value ? 600 : 400,
                transition: 'all 0.15s',
              }}
            >
              {f.label}
            </button>
          ))}
          <select
            value={isMoreStatus ? statusFilter : ''}
            onChange={e => e.target.value && onStatusChange(e.target.value)}
            style={{
              padding: '5px 10px', fontSize: 11, border: `1px solid ${isMoreStatus ? 'var(--qp-green)' : 'var(--qp-beige-2)'}`,
              borderRadius: 20, backgroundColor: isMoreStatus ? 'var(--qp-green)' : 'white',
              color: isMoreStatus ? 'white' : 'var(--qp-charcoal-2)',
              cursor: 'pointer', outline: 'none',
            }}
          >
            <option value="">More...</option>
            {MORE_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {/* Result count + clear */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <span style={{ fontSize: 12, color: 'var(--qp-charcoal-2)' }}>
            {totalResults} result{totalResults !== 1 ? 's' : ''}
          </span>
          {hasFilters && (
            <button
              onClick={onClear}
              style={{
                padding: '4px 10px', fontSize: 11, border: '1px solid var(--qp-red)',
                borderRadius: 20, backgroundColor: 'white', color: 'var(--qp-red)',
                cursor: 'pointer',
              }}
            >
              Clear ×
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
