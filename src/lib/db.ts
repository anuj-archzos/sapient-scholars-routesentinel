import path from 'path';
import fs from 'fs';
import { SEED_SUPPLIERS, SEED_SUPPLIER_PRODUCTS, buildSeedDeliveries } from './supplierSeed';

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
    CREATE TABLE IF NOT EXISTS inventory_products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL DEFAULT 'paper',
      unit TEXT NOT NULL DEFAULT 'reams',
      current_stock INTEGER NOT NULL DEFAULT 0,
      min_stock INTEGER NOT NULL DEFAULT 50,
      safety_stock INTEGER NOT NULL DEFAULT 100,
      max_stock INTEGER NOT NULL DEFAULT 1000,
      reorder_quantity INTEGER NOT NULL DEFAULT 500,
      lead_time_days INTEGER NOT NULL DEFAULT 7,
      unit_cost REAL NOT NULL DEFAULT 0,
      warehouse_location TEXT NOT NULL DEFAULT 'Main Warehouse',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS inventory_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL REFERENCES inventory_products(id),
      movement_type TEXT NOT NULL CHECK(movement_type IN ('inbound','outbound','adjustment','return')),
      quantity INTEGER NOT NULL,
      reference_type TEXT,
      reference_id TEXT,
      notes TEXT,
      performed_by TEXT NOT NULL DEFAULT 'system',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS restock_recommendations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL REFERENCES inventory_products(id),
      recommended_quantity INTEGER NOT NULL,
      urgency TEXT NOT NULL DEFAULT 'medium' CHECK(urgency IN ('critical','high','medium','low')),
      reason TEXT NOT NULL,
      days_until_stockout REAL,
      reorder_point INTEGER NOT NULL,
      current_stock INTEGER NOT NULL,
      daily_consumption_rate REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','dismissed','ordered')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_inv_movements_product ON inventory_movements(product_id);
    CREATE INDEX IF NOT EXISTS idx_inv_movements_created ON inventory_movements(created_at);
    CREATE INDEX IF NOT EXISTS idx_restock_status ON restock_recommendations(status);
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_login TEXT
    );
    CREATE TABLE IF NOT EXISTS suppliers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      contact_name TEXT NOT NULL DEFAULT '',
      contact_email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      categories TEXT NOT NULL DEFAULT '',
      payment_terms TEXT NOT NULL DEFAULT 'Net 30',
      contract_lead_time_days INTEGER NOT NULL DEFAULT 7,
      notes TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      source TEXT NOT NULL DEFAULT 'recorded' CHECK(source IN ('seed','recorded')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS supplier_products (
      supplier_id TEXT NOT NULL REFERENCES suppliers(id),
      product_id TEXT NOT NULL REFERENCES inventory_products(id),
      unit_price REAL NOT NULL DEFAULT 0,
      quoted_lead_time_days INTEGER NOT NULL DEFAULT 7,
      is_primary INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (supplier_id, product_id)
    );
    CREATE TABLE IF NOT EXISTS supplier_deliveries (
      id TEXT PRIMARY KEY,
      po_number TEXT UNIQUE NOT NULL,
      supplier_id TEXT NOT NULL REFERENCES suppliers(id),
      product_id TEXT NOT NULL REFERENCES inventory_products(id),
      quantity_ordered INTEGER NOT NULL,
      quantity_received INTEGER NOT NULL DEFAULT 0,
      quantity_rejected INTEGER NOT NULL DEFAULT 0,
      order_date TEXT NOT NULL,
      promised_date TEXT NOT NULL,
      delivered_date TEXT,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','delivered','cancelled')),
      source TEXT NOT NULL DEFAULT 'recorded' CHECK(source IN ('seed','recorded')),
      notes TEXT,
      recorded_by TEXT NOT NULL DEFAULT 'system',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_sup_deliveries_supplier ON supplier_deliveries(supplier_id);
    CREATE INDEX IF NOT EXISTS idx_sup_deliveries_product ON supplier_deliveries(product_id);
  `);
  seedIfEmpty(db);
  seedSuppliersIfEmptySqlite(db);
}

// Checkpoint 3: supplier demo seed (source = 'seed'), independent of the CP1/CP2 seeds
function seedSuppliersIfEmptySqlite(db: any) {
  const count = (db.prepare('SELECT COUNT(*) as c FROM suppliers').get() as { c: number }).c;
  if (count > 0) return;
  const hasProducts = (db.prepare("SELECT COUNT(*) as c FROM inventory_products WHERE id IN ('prod_001','prod_008')").get() as { c: number }).c === 2;
  if (!hasProducts) return;

  const tx = db.transaction(() => {
    const is = db.prepare(`INSERT INTO suppliers (id,name,code,contact_name,contact_email,phone,city,categories,payment_terms,contract_lead_time_days,notes,is_active,source)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    for (const s of SEED_SUPPLIERS) {
      is.run(s.id, s.name, s.code, s.contact_name, s.contact_email, s.phone, s.city, s.categories, s.payment_terms, s.contract_lead_time_days, s.notes, s.is_active ? 1 : 0, s.source);
    }
    const ip = db.prepare('INSERT INTO supplier_products (supplier_id,product_id,unit_price,quoted_lead_time_days,is_primary) VALUES (?,?,?,?,?)');
    for (const p of SEED_SUPPLIER_PRODUCTS) ip.run(p.supplier_id, p.product_id, p.unit_price, p.quoted_lead_time_days, p.is_primary ? 1 : 0);
    const id = db.prepare(`INSERT INTO supplier_deliveries (id,po_number,supplier_id,product_id,quantity_ordered,quantity_received,quantity_rejected,order_date,promised_date,delivered_date,status,source,notes,recorded_by,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    for (const d of buildSeedDeliveries()) {
      id.run(d.id, d.po_number, d.supplier_id, d.product_id, d.quantity_ordered, d.quantity_received, d.quantity_rejected, d.order_date, d.promised_date, d.delivered_date, d.status, d.source, d.notes, d.recorded_by, d.created_at);
    }
  });
  tx();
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

  // Seed demo users
  const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  if (userCount === 0) {
    const bcrypt = require('bcryptjs');
    const demoUsers = [
      { id: 'usr_001', email: 'superadmin@quillmont.com', name: 'Michael Scott',  role: 'super_admin',      pw: 'SuperAdmin2026!' },
      { id: 'usr_002', email: 'admin@quillmont.com',      name: 'Dwight Schrute', role: 'admin',            pw: 'Admin2026!' },
      { id: 'usr_003', email: 'dispatch@quillmont.com',   name: 'Jim Halpert',    role: 'dispatch_manager', pw: 'Dispatch2026!' },
      { id: 'usr_004', email: 'inventory@quillmont.com',  name: 'Darryl Philbin', role: 'inventory_manager',pw: 'Inventory2026!' },
      { id: 'usr_005', email: 'viewer@quillmont.com',     name: 'Pam Beesly',     role: 'viewer',           pw: 'Viewer2026!' },
      { id: 'usr_006', email: 'demo@quillmont.com',       name: 'Ryan Howard',    role: 'demo',             pw: 'Demo2026!' },
    ];
    const iu = db.prepare('INSERT OR IGNORE INTO users (id, email, password_hash, name, role) VALUES (?, ?, ?, ?, ?)');
    for (const u of demoUsers) {
      iu.run(u.id, u.email, bcrypt.hashSync(u.pw, 10), u.name, u.role);
    }
  }

  // Seed inventory products
  const invCount = (db.prepare('SELECT COUNT(*) as c FROM inventory_products').get() as { c: number }).c;
  if (invCount > 0) return;

  db.exec(`
    INSERT INTO inventory_products (id,name,sku,category,unit,current_stock,min_stock,safety_stock,max_stock,reorder_quantity,lead_time_days,unit_cost,warehouse_location) VALUES
    ('prod_001','Quillmont A4 Standard','QP-A4-STD','paper','reams',342,100,150,2000,800,7,4.50,'Scranton Warehouse'),
    ('prod_002','Quillmont A4 Premium','QP-A4-PREM','paper','reams',89,80,120,1500,600,7,8.20,'Scranton Warehouse'),
    ('prod_003','Quillmont Legal Paper','QP-LGL-STD','paper','reams',205,60,100,1000,400,10,5.80,'Scranton Warehouse'),
    ('prod_004','Quillmont Cardstock','QP-CARD-HVY','cardstock','reams',45,30,60,800,350,14,12.40,'Scranton Warehouse'),
    ('prod_005','Quillmont Envelopes #10','QP-ENV-10','envelopes','boxes',28,25,50,500,250,5,18.90,'Mail Room'),
    ('prod_006','Quillmont Glossy Photo','QP-PHOTO-GL','specialty','reams',156,40,80,600,300,12,22.00,'Scranton Warehouse'),
    ('prod_007','Quillmont Recycled Bond','QP-RECY-BND','paper','reams',67,70,120,1200,500,7,5.10,'Scranton Warehouse'),
    ('prod_008','Quillmont Executive Letterhead','QP-EXEC-LTR','specialty','reams',12,20,40,400,200,10,35.60,'Executive Suite')
    ON CONFLICT(id) DO NOTHING;
  `);

  // Seed movement history (last 30 days) for meaningful forecasts
  db.exec(`
    INSERT INTO inventory_movements (product_id,movement_type,quantity,reference_type,notes,performed_by,created_at) VALUES
    ('prod_001','outbound',80,'shipment','Weekly bulk order dispatch','system',datetime('now','-28 days')),
    ('prod_001','outbound',65,'shipment','Corporate client dispatch','system',datetime('now','-21 days')),
    ('prod_001','outbound',90,'shipment','Retail chain fulfillment','system',datetime('now','-14 days')),
    ('prod_001','outbound',75,'shipment','Standard weekly dispatch','system',datetime('now','-7 days')),
    ('prod_002','outbound',30,'shipment','Premium order batch','system',datetime('now','-25 days')),
    ('prod_002','outbound',40,'shipment','Design studio order','system',datetime('now','-12 days')),
    ('prod_002','outbound',35,'shipment','Monthly restock dispatch','system',datetime('now','-3 days')),
    ('prod_003','outbound',50,'shipment','Legal firm dispatch','system',datetime('now','-20 days')),
    ('prod_003','outbound',45,'shipment','Government contract','system',datetime('now','-8 days')),
    ('prod_004','outbound',25,'shipment','Print shop order','system',datetime('now','-15 days')),
    ('prod_004','outbound',30,'shipment','Marketing agency','system',datetime('now','-5 days')),
    ('prod_005','outbound',15,'shipment','Office supplies dispatch','system',datetime('now','-18 days')),
    ('prod_005','outbound',20,'shipment','Corporate stationery','system',datetime('now','-6 days')),
    ('prod_006','outbound',40,'shipment','Photography studio','system',datetime('now','-22 days')),
    ('prod_006','outbound',35,'shipment','Marketing materials','system',datetime('now','-9 days')),
    ('prod_007','outbound',55,'shipment','Eco-friendly client batch','system',datetime('now','-16 days')),
    ('prod_007','outbound',60,'shipment','Green office supply','system',datetime('now','-4 days')),
    ('prod_008','outbound',8,'shipment','Executive communications','system',datetime('now','-12 days')),
    ('prod_008','outbound',10,'shipment','Board meeting materials','system',datetime('now','-3 days'));
  `);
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

  // Inventory tables
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS inventory_products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL DEFAULT 'paper',
      unit TEXT NOT NULL DEFAULT 'reams',
      current_stock INTEGER NOT NULL DEFAULT 0,
      min_stock INTEGER NOT NULL DEFAULT 50,
      safety_stock INTEGER NOT NULL DEFAULT 100,
      max_stock INTEGER NOT NULL DEFAULT 1000,
      reorder_quantity INTEGER NOT NULL DEFAULT 500,
      lead_time_days INTEGER NOT NULL DEFAULT 7,
      unit_cost DOUBLE PRECISION NOT NULL DEFAULT 0,
      warehouse_location TEXT NOT NULL DEFAULT 'Main Warehouse',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS inventory_movements (
      id SERIAL PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES inventory_products(id),
      movement_type TEXT NOT NULL CHECK(movement_type IN ('inbound','outbound','adjustment','return')),
      quantity INTEGER NOT NULL,
      reference_type TEXT,
      reference_id TEXT,
      notes TEXT,
      performed_by TEXT NOT NULL DEFAULT 'system',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS restock_recommendations (
      id SERIAL PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES inventory_products(id),
      recommended_quantity INTEGER NOT NULL,
      urgency TEXT NOT NULL DEFAULT 'medium' CHECK(urgency IN ('critical','high','medium','low')),
      reason TEXT NOT NULL,
      days_until_stockout DOUBLE PRECISION,
      reorder_point INTEGER NOT NULL,
      current_stock INTEGER NOT NULL,
      daily_consumption_rate DOUBLE PRECISION NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','dismissed','ordered')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await adapter.execute('CREATE INDEX IF NOT EXISTS idx_inv_movements_product ON inventory_movements(product_id)');
  await adapter.execute('CREATE INDEX IF NOT EXISTS idx_inv_movements_created ON inventory_movements(created_at)');
  await adapter.execute('CREATE INDEX IF NOT EXISTS idx_restock_status ON restock_recommendations(status)');

  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_login TIMESTAMPTZ
    )
  `);

  // Checkpoint 3: supplier tables
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS suppliers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      contact_name TEXT NOT NULL DEFAULT '',
      contact_email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      categories TEXT NOT NULL DEFAULT '',
      payment_terms TEXT NOT NULL DEFAULT 'Net 30',
      contract_lead_time_days INTEGER NOT NULL DEFAULT 7,
      notes TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      source TEXT NOT NULL DEFAULT 'recorded' CHECK(source IN ('seed','recorded')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS supplier_products (
      supplier_id TEXT NOT NULL REFERENCES suppliers(id),
      product_id TEXT NOT NULL REFERENCES inventory_products(id),
      unit_price DOUBLE PRECISION NOT NULL DEFAULT 0,
      quoted_lead_time_days INTEGER NOT NULL DEFAULT 7,
      is_primary INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (supplier_id, product_id)
    )
  `);
  await adapter.execute(`
    CREATE TABLE IF NOT EXISTS supplier_deliveries (
      id TEXT PRIMARY KEY,
      po_number TEXT UNIQUE NOT NULL,
      supplier_id TEXT NOT NULL REFERENCES suppliers(id),
      product_id TEXT NOT NULL REFERENCES inventory_products(id),
      quantity_ordered INTEGER NOT NULL,
      quantity_received INTEGER NOT NULL DEFAULT 0,
      quantity_rejected INTEGER NOT NULL DEFAULT 0,
      order_date TEXT NOT NULL,
      promised_date TEXT NOT NULL,
      delivered_date TEXT,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','delivered','cancelled')),
      source TEXT NOT NULL DEFAULT 'recorded' CHECK(source IN ('seed','recorded')),
      notes TEXT,
      recorded_by TEXT NOT NULL DEFAULT 'system',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await adapter.execute('CREATE INDEX IF NOT EXISTS idx_sup_deliveries_supplier ON supplier_deliveries(supplier_id)');
  await adapter.execute('CREATE INDEX IF NOT EXISTS idx_sup_deliveries_product ON supplier_deliveries(product_id)');

  const rows = await adapter.query<{ c: string }>('SELECT COUNT(*) as c FROM vehicles');
  if (parseInt(rows[0]?.c ?? '0') === 0) {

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

  } // end vehicles seed block

  // Inventory seed
  const invRows = await adapter.query<{ c: string }>('SELECT COUNT(*) as c FROM inventory_products');
  if (parseInt(invRows[0]?.c ?? '0') === 0) {

  const products = [
    ['prod_001','Quillmont A4 Standard','QP-A4-STD','paper','reams',342,100,150,2000,800,7,4.50,'Scranton Warehouse'],
    ['prod_002','Quillmont A4 Premium','QP-A4-PREM','paper','reams',89,80,120,1500,600,7,8.20,'Scranton Warehouse'],
    ['prod_003','Quillmont Legal Paper','QP-LGL-STD','paper','reams',205,60,100,1000,400,10,5.80,'Scranton Warehouse'],
    ['prod_004','Quillmont Cardstock','QP-CARD-HVY','cardstock','reams',45,30,60,800,350,14,12.40,'Scranton Warehouse'],
    ['prod_005','Quillmont Envelopes #10','QP-ENV-10','envelopes','boxes',28,25,50,500,250,5,18.90,'Mail Room'],
    ['prod_006','Quillmont Glossy Photo','QP-PHOTO-GL','specialty','reams',156,40,80,600,300,12,22.00,'Scranton Warehouse'],
    ['prod_007','Quillmont Recycled Bond','QP-RECY-BND','paper','reams',67,70,120,1200,500,7,5.10,'Scranton Warehouse'],
    ['prod_008','Quillmont Executive Letterhead','QP-EXEC-LTR','specialty','reams',12,20,40,400,200,10,35.60,'Executive Suite'],
  ];
  for (const p of products) {
    await adapter.execute(
      `INSERT INTO inventory_products (id,name,sku,category,unit,current_stock,min_stock,safety_stock,max_stock,reorder_quantity,lead_time_days,unit_cost,warehouse_location)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT(id) DO NOTHING`,
      p
    );
  }

  // Seed movement history for forecasting
  const movements: Array<[string, string, number, string, string]> = [
    ['prod_001','outbound',80,'shipment','Weekly bulk order dispatch'],
    ['prod_001','outbound',65,'shipment','Corporate client dispatch'],
    ['prod_001','outbound',90,'shipment','Retail chain fulfillment'],
    ['prod_001','outbound',75,'shipment','Standard weekly dispatch'],
    ['prod_002','outbound',30,'shipment','Premium order batch'],
    ['prod_002','outbound',40,'shipment','Design studio order'],
    ['prod_002','outbound',35,'shipment','Monthly restock dispatch'],
    ['prod_003','outbound',50,'shipment','Legal firm dispatch'],
    ['prod_003','outbound',45,'shipment','Government contract'],
    ['prod_004','outbound',25,'shipment','Print shop order'],
    ['prod_004','outbound',30,'shipment','Marketing agency'],
    ['prod_005','outbound',15,'shipment','Office supplies dispatch'],
    ['prod_005','outbound',20,'shipment','Corporate stationery'],
    ['prod_006','outbound',40,'shipment','Photography studio'],
    ['prod_006','outbound',35,'shipment','Marketing materials'],
    ['prod_007','outbound',55,'shipment','Eco-friendly client batch'],
    ['prod_007','outbound',60,'shipment','Green office supply'],
    ['prod_008','outbound',8,'shipment','Executive communications'],
    ['prod_008','outbound',10,'shipment','Board meeting materials'],
  ];
  const daysAgo = [28,21,14,7,25,12,3,20,8,15,5,18,6,22,9,16,4,12,3];
  for (let i = 0; i < movements.length; i++) {
    const [pid, mtype, qty, reftype, notes] = movements[i];
    const daysBack = daysAgo[i] ?? 10;
    const ts = new Date(Date.now() - daysBack * 86400000);
    await adapter.execute(
      `INSERT INTO inventory_movements (product_id,movement_type,quantity,reference_type,notes,performed_by,created_at)
       VALUES ($1,$2,$3,$4,$5,'system',$6)`,
      [pid, mtype, qty, reftype, notes, ts.toISOString()]
    );
  }
  } // end inventory seed block

  // Seed demo users (pre-hashed — safe to commit, hashes are not reversible)
  const userRows = await adapter.query<{ c: string }>('SELECT COUNT(*) as c FROM users');
  if (parseInt(userRows[0]?.c ?? '0') === 0) {
    const seedUsers = [
      { id:'usr_001', email:'superadmin@quillmont.com', name:'Michael Scott',  role:'super_admin',       h:'$2b$10$U8wcSQyv42GDB4/ArHEXZ.n6uY3VrqgdGoPm7QqMCuhtZJeNFbHde' },
      { id:'usr_002', email:'admin@quillmont.com',      name:'Dwight Schrute', role:'admin',              h:'$2b$10$r8oeJyQhNJr2n7OxQkVlwO.4jbB6ilZQCZT9izwgeue1jR3nYHVSW' },
      { id:'usr_003', email:'dispatch@quillmont.com',   name:'Jim Halpert',    role:'dispatch_manager',   h:'$2b$10$qaDnfzZIDFluH4ACgdbGP.Ahaaq9z1mgFcyokP.bzhMb1Rhyu/TEe' },
      { id:'usr_004', email:'inventory@quillmont.com',  name:'Darryl Philbin', role:'inventory_manager',  h:'$2b$10$jcFrtoEtAvLQwxPVUZM78uk4dMgdr5rqjoP4gnPKDYUUOHu5zBcRW' },
      { id:'usr_005', email:'viewer@quillmont.com',     name:'Pam Beesly',     role:'viewer',             h:'$2b$10$GdlYpNmcMNO5Ykdhw92gZO55UPom.DzelIAbiYhq1x1NYVGcQzpI.' },
      { id:'usr_006', email:'demo@quillmont.com',       name:'Ryan Howard',    role:'demo',               h:'$2b$10$7GZR25kP6lhqkYH8Cf1x.uSWVeKhzN5BxcVVEx4UZVd6xstgkpUgq' },
    ];
    for (const u of seedUsers) {
      await adapter.execute(
        'INSERT INTO users (id, email, password_hash, name, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING',
        [u.id, u.email, u.h, u.name, u.role]
      );
    }
  }

  // Checkpoint 3: supplier demo seed (source = 'seed')
  const supRows = await adapter.query<{ c: string }>('SELECT COUNT(*) as c FROM suppliers');
  const prodRows = await adapter.query<{ c: string }>("SELECT COUNT(*) as c FROM inventory_products WHERE id IN ('prod_001','prod_008')");
  if (parseInt(String(supRows[0]?.c ?? '0')) === 0 && parseInt(String(prodRows[0]?.c ?? '0')) === 2) {
    for (const s of SEED_SUPPLIERS) {
      await adapter.execute(
        `INSERT INTO suppliers (id,name,code,contact_name,contact_email,phone,city,categories,payment_terms,contract_lead_time_days,notes,is_active,source)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT DO NOTHING`,
        [s.id, s.name, s.code, s.contact_name, s.contact_email, s.phone, s.city, s.categories, s.payment_terms, s.contract_lead_time_days, s.notes, s.is_active ? 1 : 0, s.source]
      );
    }
    for (const p of SEED_SUPPLIER_PRODUCTS) {
      await adapter.execute(
        'INSERT INTO supplier_products (supplier_id,product_id,unit_price,quoted_lead_time_days,is_primary) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING',
        [p.supplier_id, p.product_id, p.unit_price, p.quoted_lead_time_days, p.is_primary ? 1 : 0]
      );
    }
    for (const d of buildSeedDeliveries()) {
      await adapter.execute(
        `INSERT INTO supplier_deliveries (id,po_number,supplier_id,product_id,quantity_ordered,quantity_received,quantity_rejected,order_date,promised_date,delivered_date,status,source,notes,recorded_by,created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) ON CONFLICT DO NOTHING`,
        [d.id, d.po_number, d.supplier_id, d.product_id, d.quantity_ordered, d.quantity_received, d.quantity_rejected, d.order_date, d.promised_date, d.delivered_date, d.status, d.source, d.notes, d.recorded_by, d.created_at]
      );
    }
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
