# The Schrute Logistics — System Architecture

> EXCEPTIONS 2026 — Path 04 · Sapient Scholars, Team 11
> Two-checkpoint logistics and inventory intelligence platform for Quillmont Paper Co.

## System Overview

```mermaid
graph TB
    subgraph Client["Browser / Mobile"]
        UI[Next.js React App]
        Map[MapLibre GL Map]
        Auth[Auth Middleware<br>JWT + Cookies]
    end

    subgraph Server["Vercel Edge / Node.js"]
        Middleware[Next.js Middleware<br>Route Protection]
        API[API Routes<br>/api/shipments, /api/vehicles<br>/api/stats, /api/analytics<br>/api/notifications<br>/api/inventory, /api/auth<br>/api/admin/users]
        DBAdapter[DB Adapter<br>src/lib/db.ts]
    end

    subgraph Storage["Database Layer"]
        SQLite[(SQLite<br>local dev)]
        Neon[(Neon PostgreSQL<br>production)]
    end

    UI -->|fetch| API
    Map -->|OpenStreetMap tiles| OSM[OpenStreetMap CDN]
    API --> DBAdapter
    DBAdapter -->|DATABASE_URL = file| SQLite
    DBAdapter -->|DATABASE_URL = postgresql| Neon
```

## Database Schema

```mermaid
erDiagram
    VEHICLES {
        text id PK
        text license_plate
        text model
        text driver_name
        text status
        real lat
        real lng
        text last_updated
    }

    SHIPMENTS {
        text id PK
        text tracking_number
        text customer_name
        text customer_email
        text origin
        text destination
        text status
        text priority
        real weight_kg
        text vehicle_id FK
        real origin_lat
        real origin_lng
        real dest_lat
        real dest_lng
        real current_lat
        real current_lng
        text estimated_delivery
        text actual_delivery
        text created_at
        text updated_at
    }

    SHIPMENT_HISTORY {
        integer id PK
        text shipment_id FK
        text status
        text location
        real lat
        real lng
        text notes
        text timestamp
    }

    VEHICLES ||--o{ SHIPMENTS : "carries"
    SHIPMENTS ||--o{ SHIPMENT_HISTORY : "has events"
```

## Request Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js API
    participant D as DB Adapter
    participant DB as SQLite / Neon

    B->>N: GET /api/shipments?search=X
    N->>D: getDb()
    D-->>N: DbAdapter instance
    N->>D: db.query("SELECT ... WHERE tracking_number ILIKE $1", ["%X%"])
    D->>DB: Normalised SQL (? params for SQLite, $1 for Neon)
    DB-->>D: Row[]
    D-->>N: { rows }
    N-->>B: JSON response
```

## Component Tree

```mermaid
graph TD
    Layout[app/layout.tsx]
    Page[app/page.tsx]
    Dashboard[Dashboard.tsx]

    Layout --> Page
    Page --> Dashboard

    Dashboard --> Header
    Dashboard --> Nav[Office Nav]

    Header --> NotificationBell

    Dashboard --> Reception[ReceptionSection]
    Dashboard --> Bullpen[BullpenSection]
    Dashboard --> Manager[ManagerSection]
    Dashboard --> Conference[ConferenceSection]
    Dashboard --> Warehouse[WarehouseSection]
    Dashboard --> Dispatch[DispatchSection]
    Dashboard --> LiveMap

    Reception --> KpiCard
    Reception --> RecentActivity

    Conference --> AnalyticsPanel

    Dispatch --> SearchFilterBar
    Dispatch --> ShipmentTable
    Dispatch --> StatsBar

    ShipmentTable --> ShipmentModal
    ShipmentModal --> ShipmentTimeline
```

## Deployment Architecture

```mermaid
graph LR
    subgraph Dev["Local Development"]
        DevApp[Next.js Dev Server<br>:3000]
        DevDB[(SQLite<br>data/routesentinel.db)]
        DevApp <--> DevDB
    end

    subgraph GitHub["GitHub"]
        Feature[feature/* branches] --> Develop[develop]
        Develop --> Staging[staging]
        Staging --> Main[main]
    end

    subgraph Prod["Vercel Production"]
        Vercel[Vercel Edge<br>exceptions-hackathon]
        NeonDB[(Neon PostgreSQL<br>Auto-provisioned)]
        Vercel <--> NeonDB
    end

    Main -->|Auto-deploy| Vercel
```

## Dual-Mode DB Adapter

The `src/lib/db.ts` module exposes a single `getDb()` function that returns a `DbAdapter` instance. The adapter is chosen at runtime based on the `DATABASE_URL` environment variable:

| Environment | `DATABASE_URL` prefix | Adapter used |
|-------------|----------------------|--------------|
| Local dev | `./data/...` or unset | `better-sqlite3` (sync, wrapped async) |
| Vercel/Neon | `postgresql://` | `@neondatabase/serverless` |

The SQLite adapter normalises PostgreSQL syntax before execution:
- `$1`, `$2`... → `?` (positional → positional for SQLite)
- `::int`, `::text`... → removed (type casts)
- `NOW()` → `datetime('now')`
- `ILIKE` → `LIKE` (case-insensitive on SQLite due to UTF-8 collation)

---

## Checkpoint 2 — Inventory Intelligence Schema

```mermaid
erDiagram
    INVENTORY_PRODUCTS {
        text id PK
        text name
        text sku UK
        text category
        text unit
        integer current_stock
        integer min_stock
        integer safety_stock
        integer max_stock
        integer reorder_quantity
        integer lead_time_days
        real unit_cost
        text warehouse_location
        text created_at
        text updated_at
    }

    INVENTORY_MOVEMENTS {
        integer id PK
        text product_id FK
        text movement_type
        integer quantity
        text reference_type
        text reference_id
        text notes
        text performed_by
        text created_at
    }

    RESTOCK_RECOMMENDATIONS {
        integer id PK
        text product_id FK
        integer recommended_quantity
        text urgency
        text reason
        real days_until_stockout
        integer reorder_point
        integer current_stock
        real daily_consumption_rate
        text status
        text created_at
        text updated_at
    }

    INVENTORY_PRODUCTS ||--o{ INVENTORY_MOVEMENTS : "has movements"
    INVENTORY_PRODUCTS ||--o{ RESTOCK_RECOMMENDATIONS : "has recommendations"
```

### Forecasting Algorithm

The reorder point and stockout forecast are calculated per product using 30-day consumption data:

```
daily_rate        = SUM(outbound_movements, last_30d) / 30
reorder_point     = CEIL(daily_rate × lead_time_days) + safety_stock
days_to_stockout  = FLOOR(current_stock / daily_rate)   -- null if rate = 0
risk_level        = "critical"  if current_stock ≤ safety_stock
                  = "warning"   if current_stock ≤ reorder_point
                  = "ok"        otherwise
```

Implemented in `src/app/api/inventory/route.ts` → `computeForecast()`.

---

## Authentication & RBAC Architecture

```mermaid
sequenceDiagram
    participant Browser
    participant Middleware
    participant API
    participant DB

    Browser->>Middleware: GET /dashboard
    Middleware->>Middleware: Check sl_session cookie
    alt No valid session
        Middleware-->>Browser: 302 → /login
    else Valid JWT
        Middleware-->>Browser: 200 Continue
    end

    Browser->>API: POST /api/auth/login {email, password}
    API->>DB: SELECT user WHERE email = ?
    DB-->>API: user row + password_hash
    API->>API: bcrypt.compare(password, hash)
    alt Valid credentials
        API->>API: SignJWT({ id, email, name, role }, 8h)
        API-->>Browser: 200 + Set-Cookie: sl_session (httpOnly)
    else Invalid
        API-->>Browser: 401 Invalid credentials
    end
```

### Role Hierarchy

```
super_admin  →  admin  →  dispatch_manager
                       →  inventory_manager
                       →  viewer
                       →  demo
```

| Permission | super_admin | admin | dispatch_mgr | inventory_mgr | viewer | demo |
|-----------|:-----------:|:-----:|:------------:|:-------------:|:------:|:----:|
| view_shipments | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| create_shipment | ✓ | ✓ | ✓ | — | — | — |
| update_status | ✓ | ✓ | ✓ | — | — | — |
| view_inventory | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| adjust_inventory | ✓ | ✓ | — | ✓ | — | — |
| approve_restock | ✓ | ✓ | — | ✓ | — | — |
| view_analytics | ✓ | ✓ | — | — | ✓ | ✓ |
| manage_users | ✓ | — | — | — | — | — |

### Users Table

```sql
CREATE TABLE users (
  id           TEXT PRIMARY KEY,
  email        TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,          -- bcrypt, cost 10
  name         TEXT NOT NULL,
  role         TEXT NOT NULL DEFAULT 'viewer',
  is_active    BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  last_login   TIMESTAMPTZ
);
```

Authentication is enforced at two layers:
1. **Next.js Middleware** (`middleware.ts`) — JWT verification on every request
2. **API route guards** — `getSession()` + `can(role, permission)` checks per handler

Tokens are signed with `AUTH_SECRET` (env var) using `jose` HS256. Never stored in localStorage or exposed to JavaScript — httpOnly cookies only.
