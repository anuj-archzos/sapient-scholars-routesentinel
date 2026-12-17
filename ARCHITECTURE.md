# RouteSentinel — System Architecture

## System Overview

```mermaid
graph TB
    subgraph Client["Browser / Mobile"]
        UI[Next.js React App]
        Map[MapLibre GL Map]
    end

    subgraph Server["Vercel Edge / Node.js"]
        API[API Routes<br>/api/shipments<br>/api/vehicles<br>/api/stats<br>/api/analytics<br>/api/notifications<br>/api/simulate]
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
