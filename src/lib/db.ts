import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_URL || './data/routesentinel.db';

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  const resolvedPath = path.resolve(process.cwd(), DB_PATH);
  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  db = new Database(resolvedPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  initSchema(db);
  return db;
}

function initSchema(db: Database.Database) {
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

function seedIfEmpty(db: Database.Database) {
  const count = (db.prepare('SELECT COUNT(*) as c FROM vehicles').get() as { c: number }).c;
  if (count > 0) return;

  const vehicles = [
    { id: 'v1', name: 'DM-Truck-01', type: 'truck', current_lat: 12.9716, current_lng: 77.5946 },
    { id: 'v2', name: 'DM-Truck-02', type: 'truck', current_lat: 12.8456, current_lng: 77.6603 },
    { id: 'v3', name: 'DM-Van-01', type: 'van', current_lat: 13.0298, current_lng: 77.5952 },
  ];

  const insertVehicle = db.prepare(`INSERT INTO vehicles (id, name, type, current_lat, current_lng) VALUES (?, ?, ?, ?, ?)`);
  for (const v of vehicles) {
    insertVehicle.run(v.id, v.name, v.type, v.current_lat, v.current_lng);
  }

  const insertShipment = db.prepare(`
    INSERT INTO shipments (id, tracking_number, product, quantity, origin, origin_lat, origin_lng, destination, destination_lat, destination_lng, current_lat, current_lng, status, priority, vehicle_id, expected_delivery)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const shipmentData: Array<[string, string, string, number, string, number, number, string, number, number, number, number, string, string, string | null, string]> = [
    ['s1', 'DM-2026-001', 'A4 Copy Paper', 500, 'Scranton Warehouse', 12.9716, 77.5946, 'Bangalore Office Hub', 12.9352, 77.6245, 12.9580, 77.6050, 'in_transit', 'high', 'v1', new Date(Date.now() + 2 * 3600000).toISOString()],
    ['s2', 'DM-2026-002', 'Legal Pads', 200, 'Whitefield Depot', 12.9698, 77.7500, 'Koramangala Office', 12.9352, 77.6245, 12.9698, 77.7500, 'dispatched', 'normal', 'v2', new Date(Date.now() + 4 * 3600000).toISOString()],
    ['s3', 'DM-2026-003', 'Printer Cartridges', 50, 'HSR Layout Store', 12.9116, 77.6474, 'Indiranagar Branch', 12.9784, 77.6408, 12.9116, 77.6474, 'packed', 'urgent', 'v3', new Date(Date.now() + 6 * 3600000).toISOString()],
    ['s4', 'DM-2026-004', 'Sticky Notes (5000 units)', 5000, 'Electronic City Hub', 12.8456, 77.6603, 'MG Road Office', 12.9754, 77.6069, 12.9100, 77.6300, 'in_transit', 'normal', null, new Date(Date.now() + 1 * 3600000).toISOString()],
    ['s5', 'DM-2026-005', 'Premium Bond Paper', 1000, 'Scranton Warehouse', 12.9716, 77.5946, 'Jayanagar Office', 12.9299, 77.5831, 12.9299, 77.5831, 'delivered', 'low', null, new Date(Date.now() - 1 * 3600000).toISOString()],
  ];

  for (const row of shipmentData) {
    insertShipment.run(...row);
  }

  const insertHistory = db.prepare(`INSERT INTO shipment_history (shipment_id, status, notes, lat, lng) VALUES (?, ?, ?, ?, ?)`);
  insertHistory.run('s1', 'created', 'Shipment created', 12.9716, 77.5946);
  insertHistory.run('s1', 'confirmed', 'Order confirmed', 12.9716, 77.5946);
  insertHistory.run('s1', 'dispatched', 'Vehicle DM-Truck-01 assigned', 12.9716, 77.5946);
  insertHistory.run('s1', 'in_transit', 'En route to destination', 12.9580, 77.6050);
  insertHistory.run('s2', 'created', 'Shipment created', 12.9698, 77.7500);
  insertHistory.run('s2', 'dispatched', 'Departed from depot', 12.9698, 77.7500);
  insertHistory.run('s3', 'created', 'Order received', 12.9116, 77.6474);
  insertHistory.run('s3', 'packed', 'Items packed and ready', 12.9116, 77.6474);
  insertHistory.run('s4', 'created', 'Created', 12.8456, 77.6603);
  insertHistory.run('s4', 'in_transit', 'In transit', 12.9100, 77.6300);
  insertHistory.run('s5', 'created', 'Created', 12.9716, 77.5946);
  insertHistory.run('s5', 'delivered', 'Successfully delivered', 12.9299, 77.5831);
}
