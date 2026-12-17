import path from 'path';
import fs from 'fs';

export type Row = Record<string, unknown>;

interface DbAdapter {
  query<T = Row>(sql: string, params?: unknown[]): Promise<T[]>;
  queryOne<T = Row>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<void>;
}

function isNeon(): boolean {
  const url = process.env.DATABASE_URL || '';
  return url.startsWith('postgres://') || url.startsWith('postgresql://');
}

// ── NEON ADAPTER ──────────────────────────────────────────────────────────────
function createNeonAdapter(): DbAdapter {
  const { neon } = require('@neondatabase/serverless');
  const sql = neon(process.env.DATABASE_URL!);

  return {
    async query<T = Row>(queryStr: string, params: unknown[] = []): Promise<T[]> {
      const rows = await sql.query(queryStr, params);
      return rows as T[];
    },
    async queryOne<T = Row>(queryStr: string, params: unknown[] = []): Promise<T | null> {
      const rows = await sql.query(queryStr, params);
      return (rows[0] as T) ?? null;
    },
    async execute(queryStr: string, params: unknown[] = []): Promise<void> {
      await sql.query(queryStr, params);
    },
  };
}

// ── SQLITE ADAPTER ────────────────────────────────────────────────────────────
function createSqliteAdapter(): DbAdapter {
  const Database = require('better-sqlite3');
  const DB_PATH = process.env.DATABASE_URL || './data/routesentinel.db';
  const resolvedPath = path.resolve(process.cwd(), DB_PATH);
  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const db = new Database(resolvedPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  initSqliteSchema(db);

  const norm = (s: string) =>
    s.replace(/\$\d+/g, '?').replace(/::\w+/g, '').replace(/NOW\(\)/gi, "datetime('now')");

  return {
    async query<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
      return db.prepare(norm(sql)).all(...params) as T[];
    },
    async queryOne<T = Row>(sql: string, params: unknown[] = []): Promise<T | null> {
      return (db.prepare(norm(sql)).get(...params) as T) ?? null;
    },
    async execute(sql: string, params: unknown[] = []): Promise<void> {
      db.prepare(norm(sql)).run(...params);
    },
  };
}

function initSqliteSchema(db: any) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'truck',
      status TEXT NOT NULL DEFAULT 'available',
      current_lat REAL,
      current_lng REAL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS shipments (
      id TEXT PRIMARY KEY,
      tracking_number TEXT NOT NULL UNIQUE,
      product TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      origin TEXT NOT NULL,
      origin_lat REAL NOT NULL,
      origin_lng REAL NOT NULL,
      destination TEXT NOT NULL,
      destination_lat REAL NOT NULL,
      destination_lng REAL NOT NULL,
      current_lat REAL,
      current_lng REAL,
      status TEXT NOT NULL DEFAULT 'created',
      priority TEXT NOT NULL DEFAULT 'normal',
      vehicle_id TEXT REFERENCES vehicles(id),
      expected_delivery TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS shipment_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shipment_id TEXT NOT NULL REFERENCES shipments(id),
      status TEXT NOT NULL,
      notes TEXT,
      location TEXT,
      lat REAL,
      lng REAL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status);
    CREATE INDEX IF NOT EXISTS idx_history_shipment ON shipment_history(shipment_id);
  `);
  seedIfEmpty(db);
}

function seedIfEmpty(db: any) {
  const count = (db.prepare('SELECT COUNT(*) as c FROM vehicles').get() as { c: number }).c;
  if (count > 0) return;

  const vehicles = [
    { id: 'v1', name: 'DM-Truck-01', type: 'truck', current_lat: 12.9716, current_lng: 77.5946 },
    { id: 'v2', name: 'DM-Truck-02', type: 'truck', current_lat: 12.8456, current_lng: 77.6603 },
    { id: 'v3', name: 'DM-Van-01', type: 'van', current_lat: 13.0298, current_lng: 77.5952 },
  ];
  const iv = db.prepare('INSERT INTO vehicles (id, name, type, current_lat, current_lng) VALUES (?, ?, ?, ?, ?)');
  for (const v of vehicles) iv.run(v.id, v.name, v.type, v.current_lat, v.current_lng);

  const shipments = [
    { id: 's1', tracking_number: 'DM-2026-001', product: 'A4 Copy Paper', quantity: 500, origin: 'Scranton Warehouse', origin_lat: 12.9716, origin_lng: 77.5946, destination: 'Bangalore Office Hub', destination_lat: 12.9352, destination_lng: 77.6245, current_lat: 12.9580, current_lng: 77.6050, status: 'in_transit', priority: 'high', vehicle_id: 'v1', expected_delivery: new Date(Date.now() + 2 * 3600000).toISOString() },
    { id: 's2', tracking_number: 'DM-2026-002', product: 'Legal Pads', quantity: 200, origin: 'Whitefield Depot', origin_lat: 12.9698, origin_lng: 77.7500, destination: 'Koramangala Office', destination_lat: 12.9352, destination_lng: 77.6245, current_lat: 12.9698, current_lng: 77.7500, status: 'dispatched', priority: 'normal', vehicle_id: 'v2', expected_delivery: new Date(Date.now() + 4 * 3600000).toISOString() },
    { id: 's3', tracking_number: 'DM-2026-003', product: 'Printer Cartridges', quantity: 50, origin: 'HSR Layout Store', origin_lat: 12.9116, origin_lng: 77.6474, destination: 'Indiranagar Branch', destination_lat: 12.9784, destination_lng: 77.6408, current_lat: 12.9116, current_lng: 77.6474, status: 'packed', priority: 'urgent', vehicle_id: 'v3', expected_delivery: new Date(Date.now() + 6 * 3600000).toISOString() },
    { id: 's4', tracking_number: 'DM-2026-004', product: 'Sticky Notes (5000 units)', quantity: 5000, origin: 'Electronic City Hub', origin_lat: 12.8456, origin_lng: 77.6603, destination: 'MG Road Office', destination_lat: 12.9754, destination_lng: 77.6069, current_lat: 12.9100, current_lng: 77.6300, status: 'in_transit', priority: 'normal', vehicle_id: null, expected_delivery: new Date(Date.now() + 1 * 3600000).toISOString() },
    { id: 's5', tracking_number: 'DM-2026-005', product: 'Premium Bond Paper', quantity: 1000, origin: 'Scranton Warehouse', origin_lat: 12.9716, origin_lng: 77.5946, destination: 'Jayanagar Office', destination_lat: 12.9299, destination_lng: 77.5831, current_lat: 12.9299, current_lng: 77.5831, status: 'delivered', priority: 'low', vehicle_id: null, expected_delivery: new Date(Date.now() - 3600000).toISOString() },
  ];
  const is = db.prepare('INSERT INTO shipments (id, tracking_number, product, quantity, origin, origin_lat, origin_lng, destination, destination_lat, destination_lng, current_lat, current_lng, status, priority, vehicle_id, expected_delivery) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  for (const s of shipments) is.run(s.id, s.tracking_number, s.product, s.quantity, s.origin, s.origin_lat, s.origin_lng, s.destination, s.destination_lat, s.destination_lng, s.current_lat, s.current_lng, s.status, s.priority, s.vehicle_id, s.expected_delivery);

  const ih = db.prepare('INSERT INTO shipment_history (shipment_id, status, notes, lat, lng) VALUES (?, ?, ?, ?, ?)');
  ih.run('s1', 'created', 'Shipment created', 12.9716, 77.5946);
  ih.run('s1', 'confirmed', 'Order confirmed', 12.9716, 77.5946);
  ih.run('s1', 'in_transit', 'En route to destination', 12.9580, 77.6050);
  ih.run('s2', 'created', 'Shipment created', 12.9698, 77.7500);
  ih.run('s2', 'dispatched', 'Departed from depot', 12.9698, 77.7500);
  ih.run('s3', 'created', 'Order received', 12.9116, 77.6474);
  ih.run('s3', 'packed', 'Items packed and ready', 12.9116, 77.6474);
  ih.run('s4', 'created', 'Created', 12.8456, 77.6603);
  ih.run('s4', 'in_transit', 'In transit', 12.9100, 77.6300);
  ih.run('s5', 'created', 'Created', 12.9716, 77.5946);
  ih.run('s5', 'delivered', 'Successfully delivered', 12.9299, 77.5831);
}

// ── Neon schema init ──────────────────────────────────────────────────────────
export async function initNeonSchema(adapter: DbAdapter): Promise<void> {
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'truck',
      status TEXT NOT NULL DEFAULT 'available',
      current_lat DOUBLE PRECISION,
      current_lng DOUBLE PRECISION,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS shipments (
      id TEXT PRIMARY KEY,
      tracking_number TEXT NOT NULL UNIQUE,
      product TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      origin TEXT NOT NULL,
      origin_lat DOUBLE PRECISION NOT NULL,
      origin_lng DOUBLE PRECISION NOT NULL,
      destination TEXT NOT NULL,
      destination_lat DOUBLE PRECISION NOT NULL,
      destination_lng DOUBLE PRECISION NOT NULL,
      current_lat DOUBLE PRECISION,
      current_lng DOUBLE PRECISION,
      status TEXT NOT NULL DEFAULT 'created',
      priority TEXT NOT NULL DEFAULT 'normal',
      vehicle_id TEXT REFERENCES vehicles(id),
      expected_delivery TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS shipment_history (
      id SERIAL PRIMARY KEY,
      shipment_id TEXT NOT NULL REFERENCES shipments(id),
      status TEXT NOT NULL,
      notes TEXT,
      location TEXT,
      lat DOUBLE PRECISION,
      lng DOUBLE PRECISION,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await adapter.execute('CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status)');
  await adapter.execute('CREATE INDEX IF NOT EXISTS idx_history_shipment ON shipment_history(shipment_id)');

  const rows = await adapter.query<{ c: string }>('SELECT COUNT(*) as c FROM vehicles');
  if (parseInt(rows[0]?.c ?? '0') > 0) return;

  const vehicles = [
    ['v1', 'DM-Truck-01', 'truck', 12.9716, 77.5946],
    ['v2', 'DM-Truck-02', 'truck', 12.8456, 77.6603],
    ['v3', 'DM-Van-01', 'van', 13.0298, 77.5952],
  ];
  for (const [id, name, type, lat, lng] of vehicles) {
    await adapter.execute('INSERT INTO vehicles (id, name, type, current_lat, current_lng) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING', [id, name, type, lat, lng]);
  }

  const shipments = [
    ['s1', 'DM-2026-001', 'A4 Copy Paper', 500, 'Scranton Warehouse', 12.9716, 77.5946, 'Bangalore Office Hub', 12.9352, 77.6245, 12.9580, 77.6050, 'in_transit', 'high', 'v1', new Date(Date.now() + 7200000)],
    ['s2', 'DM-2026-002', 'Legal Pads', 200, 'Whitefield Depot', 12.9698, 77.7500, 'Koramangala Office', 12.9352, 77.6245, 12.9698, 77.7500, 'dispatched', 'normal', 'v2', new Date(Date.now() + 14400000)],
    ['s3', 'DM-2026-003', 'Printer Cartridges', 50, 'HSR Layout Store', 12.9116, 77.6474, 'Indiranagar Branch', 12.9784, 77.6408, 12.9116, 77.6474, 'packed', 'urgent', 'v3', new Date(Date.now() + 21600000)],
    ['s4', 'DM-2026-004', 'Sticky Notes (5000 units)', 5000, 'Electronic City Hub', 12.8456, 77.6603, 'MG Road Office', 12.9754, 77.6069, 12.9100, 77.6300, 'in_transit', 'normal', null, new Date(Date.now() + 3600000)],
    ['s5', 'DM-2026-005', 'Premium Bond Paper', 1000, 'Scranton Warehouse', 12.9716, 77.5946, 'Jayanagar Office', 12.9299, 77.5831, 12.9299, 77.5831, 'delivered', 'low', null, new Date(Date.now() - 3600000)],
  ];
  for (const s of shipments) {
    await adapter.execute(
      'INSERT INTO shipments (id, tracking_number, product, quantity, origin, origin_lat, origin_lng, destination, destination_lat, destination_lng, current_lat, current_lng, status, priority, vehicle_id, expected_delivery) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) ON CONFLICT DO NOTHING',
      s
    );
  }

  const history: Array<[string, string, string, number, number]> = [
    ['s1', 'created', 'Shipment created', 12.9716, 77.5946],
    ['s1', 'confirmed', 'Order confirmed', 12.9716, 77.5946],
    ['s1', 'in_transit', 'En route to destination', 12.9580, 77.6050],
    ['s2', 'created', 'Shipment created', 12.9698, 77.7500],
    ['s2', 'dispatched', 'Departed from depot', 12.9698, 77.7500],
    ['s3', 'created', 'Order received', 12.9116, 77.6474],
    ['s3', 'packed', 'Items packed and ready', 12.9116, 77.6474],
    ['s4', 'created', 'Created', 12.8456, 77.6603],
    ['s4', 'in_transit', 'In transit', 12.9100, 77.6300],
    ['s5', 'created', 'Created', 12.9716, 77.5946],
    ['s5', 'delivered', 'Successfully delivered', 12.9299, 77.5831],
  ];
  for (const [sid, status, notes, lat, lng] of history) {
    await adapter.execute('INSERT INTO shipment_history (shipment_id, status, notes, lat, lng) VALUES ($1, $2, $3, $4, $5)', [sid, status, notes, lat, lng]);
  }
}

// ── SINGLETON ─────────────────────────────────────────────────────────────────
let _adapter: DbAdapter | null = null;

export async function getDb(): Promise<DbAdapter> {
  if (_adapter) return _adapter;
  if (isNeon()) {
    _adapter = createNeonAdapter();
    await initNeonSchema(_adapter);
  } else {
    _adapter = createSqliteAdapter();
  }
  return _adapter;
}
