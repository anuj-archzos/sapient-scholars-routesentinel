/**
 * Checkpoint 3 — DEMONSTRATION seed data for the Supplier Scorecard.
 *
 * IMPORTANT: everything produced here is fictional demo data and is stored with
 * source = 'seed'. It is generated deterministically (fixed PRNG seeds) relative
 * to the date the database is first initialised, so the scorecard has history to
 * analyse on first load. Deliveries recorded through the app are stored with
 * source = 'recorded' and are always shown separately in the UI.
 *
 * Seeded deliveries are historical and do NOT modify current inventory levels.
 */
import type { Supplier, SupplierProduct, SupplierDelivery } from '@/types/supplier';

interface Profile {
  orders: number;
  onTimeProb: number;
  delay: [number, number];
  shortProb: number;
  shortPct: [number, number];
  rejectRate: number;
  jitter: number;
  seed: number;
}

type SeedSupplier = Omit<Supplier, 'created_at'>;

export const SEED_SUPPLIERS: SeedSupplier[] = [
  { id: 'sup_001', name: 'Nashua Pulp Mills', code: 'NPM', contact_name: 'Carol Stills', contact_email: 'orders@nashuapulp.example', phone: '+1 603-555-0141', city: 'Nashua, NH', categories: 'Copy paper, Legal paper', payment_terms: 'Net 30', contract_lead_time_days: 7, notes: 'Long-standing mill partner for core copy paper.', is_active: 1, source: 'seed' },
  { id: 'sup_002', name: 'Utica Fiber & Board', code: 'UFB', contact_name: 'Hank Tate', contact_email: 'sales@uticafiber.example', phone: '+1 315-555-0198', city: 'Utica, NY', categories: 'Cardstock, Legal paper, Copy paper', payment_terms: 'Net 45', contract_lead_time_days: 10, notes: 'Lowest unit prices; capacity is stretched in peak season.', is_active: 1, source: 'seed' },
  { id: 'sup_003', name: 'Stamford Envelope Works', code: 'SEW', contact_name: 'Danny Cordray', contact_email: 'po@stamfordenv.example', phone: '+1 203-555-0122', city: 'Stamford, CT', categories: 'Envelopes, Letterhead', payment_terms: 'Net 30', contract_lead_time_days: 5, notes: 'Converter for envelopes and printed stationery.', is_active: 1, source: 'seed' },
  { id: 'sup_004', name: 'Akron Specialty Coatings', code: 'ASC', contact_name: 'Todd Packer', contact_email: 'orders@akroncoat.example', phone: '+1 330-555-0177', city: 'Akron, OH', categories: 'Glossy photo, Cardstock', payment_terms: 'Net 15', contract_lead_time_days: 12, notes: 'Only coated-stock source in region; frequent partial shipments.', is_active: 1, source: 'seed' },
  { id: 'sup_005', name: 'Binghamton Recycled Paper Co.', code: 'BRP', contact_name: 'Holly Flax', contact_email: 'hello@binghamtonrecycled.example', phone: '+1 607-555-0109', city: 'Binghamton, NY', categories: 'Recycled bond', payment_terms: 'Net 30', contract_lead_time_days: 7, notes: 'New supplier onboarded this quarter — limited history.', is_active: 1, source: 'seed' },
  { id: 'sup_006', name: 'Hartford Executive Stationers', code: 'HES', contact_name: 'Jan Levinson', contact_email: 'accounts@hartfordexec.example', phone: '+1 860-555-0164', city: 'Hartford, CT', categories: 'Executive letterhead, Glossy photo', payment_terms: 'Net 30', contract_lead_time_days: 10, notes: 'Premium finish; QC rejections reported by warehouse.', is_active: 1, source: 'seed' },
];

export const SEED_SUPPLIER_PRODUCTS: SupplierProduct[] = [
  { supplier_id: 'sup_001', product_id: 'prod_001', unit_price: 4.10, quoted_lead_time_days: 7, is_primary: 1 },
  { supplier_id: 'sup_001', product_id: 'prod_002', unit_price: 7.60, quoted_lead_time_days: 7, is_primary: 1 },
  { supplier_id: 'sup_001', product_id: 'prod_003', unit_price: 5.40, quoted_lead_time_days: 9, is_primary: 0 },
  { supplier_id: 'sup_002', product_id: 'prod_001', unit_price: 3.85, quoted_lead_time_days: 6, is_primary: 0 },
  { supplier_id: 'sup_002', product_id: 'prod_003', unit_price: 5.20, quoted_lead_time_days: 10, is_primary: 1 },
  { supplier_id: 'sup_002', product_id: 'prod_004', unit_price: 11.20, quoted_lead_time_days: 12, is_primary: 1 },
  { supplier_id: 'sup_003', product_id: 'prod_005', unit_price: 17.40, quoted_lead_time_days: 5, is_primary: 1 },
  { supplier_id: 'sup_003', product_id: 'prod_008', unit_price: 33.00, quoted_lead_time_days: 9, is_primary: 0 },
  { supplier_id: 'sup_004', product_id: 'prod_006', unit_price: 19.80, quoted_lead_time_days: 12, is_primary: 1 },
  { supplier_id: 'sup_004', product_id: 'prod_004', unit_price: 10.90, quoted_lead_time_days: 14, is_primary: 0 },
  { supplier_id: 'sup_005', product_id: 'prod_007', unit_price: 4.70, quoted_lead_time_days: 7, is_primary: 1 },
  { supplier_id: 'sup_006', product_id: 'prod_008', unit_price: 31.50, quoted_lead_time_days: 10, is_primary: 1 },
  { supplier_id: 'sup_006', product_id: 'prod_006', unit_price: 21.00, quoted_lead_time_days: 11, is_primary: 0 },
];

const PROFILES: Record<string, Profile> = {
  sup_001: { orders: 18, onTimeProb: 0.95, delay: [1, 2], shortProb: 0.03, shortPct: [0.02, 0.05], rejectRate: 0.004, jitter: 1, seed: 101 },
  sup_002: { orders: 16, onTimeProb: 0.68, delay: [1, 5], shortProb: 0.12, shortPct: [0.04, 0.12], rejectRate: 0.012, jitter: 2, seed: 202 },
  sup_003: { orders: 14, onTimeProb: 0.9, delay: [1, 2], shortProb: 0.05, shortPct: [0.02, 0.05], rejectRate: 0.008, jitter: 1, seed: 303 },
  sup_004: { orders: 13, onTimeProb: 0.45, delay: [2, 9], shortProb: 0.35, shortPct: [0.1, 0.3], rejectRate: 0.035, jitter: 3, seed: 404 },
  sup_005: { orders: 4, onTimeProb: 1, delay: [1, 1], shortProb: 0, shortPct: [0, 0], rejectRate: 0.005, jitter: 0, seed: 505 },
  sup_006: { orders: 12, onTimeProb: 0.8, delay: [1, 3], shortProb: 0.06, shortPct: [0.03, 0.08], rejectRate: 0.07, jitter: 2, seed: 606 },
};

const BASE_QTY: Record<string, number> = {
  prod_001: 800, prod_002: 600, prod_003: 400, prod_004: 350, prod_005: 250, prod_006: 300, prod_007: 500, prod_008: 200,
};

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const DAY = 86400000;

export function buildSeedDeliveries(now = Date.now()): SupplierDelivery[] {
  const out: SupplierDelivery[] = [];
  const today = iso(now);
  const yy = today.slice(2, 4);

  for (const s of SEED_SUPPLIERS) {
    const p = PROFILES[s.id];
    const rnd = mulberry32(p.seed);
    const catalog = SEED_SUPPLIER_PRODUCTS.filter(sp => sp.supplier_id === s.id);
    const span = s.id === 'sup_005' ? 45 : 175;
    const step = span / p.orders;

    for (let i = 0; i < p.orders; i++) {
      const sp = catalog[Math.floor(rnd() * catalog.length)];
      const orderMs = now - Math.round((span - i * step) * DAY);
      const quoted = sp.quoted_lead_time_days;
      const promisedMs = orderMs + quoted * DAY;
      const base = BASE_QTY[sp.product_id] ?? 300;
      const ordered = Math.round((base * (0.5 + rnd() * 0.5)) / 10) * 10;

      const onTime = rnd() < p.onTimeProb;
      let actualLead: number;
      if (onTime) {
        actualLead = Math.max(1, quoted - Math.round(rnd() * p.jitter));
      } else {
        actualLead = quoted + p.delay[0] + Math.round(rnd() * (p.delay[1] - p.delay[0]));
      }
      const deliveredMs = orderMs + actualLead * DAY;

      const isShort = rnd() < p.shortProb;
      const received = isShort
        ? Math.round(ordered * (1 - (p.shortPct[0] + rnd() * (p.shortPct[1] - p.shortPct[0]))))
        : ordered;
      const rejected = Math.round(received * p.rejectRate * (0.4 + rnd() * 1.2));

      const delivered = deliveredMs <= now;
      out.push({
        id: `del_${s.id}_${String(i + 1).padStart(3, '0')}`,
        po_number: `PO-${yy}-${s.code}-${String(i + 1).padStart(3, '0')}`,
        supplier_id: s.id,
        product_id: sp.product_id,
        quantity_ordered: ordered,
        quantity_received: delivered ? received : 0,
        quantity_rejected: delivered ? rejected : 0,
        order_date: iso(orderMs),
        promised_date: iso(promisedMs),
        delivered_date: delivered ? iso(deliveredMs) : null,
        status: delivered ? 'delivered' : 'open',
        source: 'seed',
        notes: delivered ? (isShort ? 'Partial shipment' : (rejected > 0 ? 'Some units failed QC' : null)) : 'Awaiting delivery',
        recorded_by: 'seed',
        created_at: new Date(orderMs).toISOString(),
      });
    }
  }

  // Explicit open purchase orders for the live demo
  const openPOs: Array<[string, string, string, number, number, number]> = [
    // supplier, code, product, qty, days since order, quoted lead
    ['sup_004', 'ASC', 'prod_006', 300, 20, 12], // already overdue
    ['sup_001', 'NPM', 'prod_002', 600, 3, 7],   // due in 4 days
    ['sup_002', 'UFB', 'prod_004', 350, 8, 12],  // due in 4 days
    ['sup_006', 'HES', 'prod_008', 200, 6, 10],  // due in 4 days
  ];
  openPOs.forEach(([sid, code, pid, qty, ago, lead], idx) => {
    const orderMs = now - ago * DAY;
    out.push({
      id: `del_open_${String(idx + 1).padStart(3, '0')}`,
      po_number: `PO-${yy}-${code}-OPEN${idx + 1}`,
      supplier_id: sid, product_id: pid,
      quantity_ordered: qty, quantity_received: 0, quantity_rejected: 0,
      order_date: iso(orderMs), promised_date: iso(orderMs + lead * DAY), delivered_date: null,
      status: 'open', source: 'seed', notes: 'Awaiting delivery', recorded_by: 'seed',
      created_at: new Date(orderMs).toISOString(),
    });
  });

  return out;
}
