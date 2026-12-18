# The Schrute Logistics — System Architecture

> EXCEPTIONS 2026 — Path 04 · Sapient Scholars, Team 11
> Logistics and inventory intelligence platform for Quillmont Paper Co.

---

## System Overview

```mermaid
graph TB
    subgraph CLIENT["Browser / Mobile"]
        UI["React App — Next.js 15 App Router"]
        MAP["Leaflet.js Map — OpenStreetMap tiles"]
        DL["DevLens Inspector + CP1/CP2 Tours"]
    end

    subgraph EDGE["Vercel Edge Runtime"]
        MW["middleware.ts — JWT verify — Route guard"]
    end

    subgraph SERVER["Vercel Serverless Functions"]
        AUTH["api/auth — login, logout, me"]
        SHIP["api/shipments, stats, vehicles, analytics"]
        INV["api/inventory — forecast, restock, movements"]
        NOTIF["api/notifications"]
        ADM["api/admin/users"]
        SUP["api/suppliers — scorecards, deliveries, insights"]
        WHS["api/warehouse/status — zone health + alerts"]
        ROP["api/routes/optimize — nearest-neighbour TSP"]
        DBA["DB Adapter — src/lib/db.ts"]
    end

    subgraph DATA["Database Layer"]
        SQ[("SQLite — local dev")]
        NE[("Neon PostgreSQL — Vercel")]
    end

    OSM["OpenStreetMap CDN"]

    UI -->|"fetch + httpOnly cookie"| MW
    MW --> AUTH
    MW --> SHIP
    MW --> INV
    MW --> NOTIF
    MW --> ADM
    MW --> SUP
    MW --> WHS
    MW --> ROP
    MAP -->|"tile requests"| OSM
    AUTH --> DBA
    SHIP --> DBA
    INV --> DBA
    NOTIF --> DBA
    ADM --> DBA
    SUP --> DBA
    WHS --> DBA
    ROP --> DBA
    DBA -->|"file path"| SQ
    DBA -->|"postgresql://"| NE
```

---

## Authentication & Session Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant MW as Edge Middleware
    participant API as /api/auth/login
    participant DB as Database

    B->>MW: GET / (any protected route)
    MW->>MW: Read sl_session cookie
    alt No cookie or invalid JWT
        MW-->>B: 302 → /login
    else Valid HS256 JWT
        MW-->>B: 200 — pass through
    end

    B->>API: POST /api/auth/login {email, password}
    API->>DB: SELECT * FROM users WHERE email = $1
    DB-->>API: { id, name, role, password_hash }
    API->>API: bcryptjs.compare(password, hash)
    alt Wrong password
        API-->>B: 401 Invalid credentials
    else Correct
        API->>API: SignJWT({id, email, name, role}, 8h, AUTH_SECRET)
        API-->>B: 200 + Set-Cookie: sl_session (httpOnly, sameSite=lax)
    end
```

---

## RBAC Permission Map

```mermaid
graph LR
    SA[super_admin<br>Michael Scott]
    AD[admin<br>Dwight Schrute]
    DM[dispatch_manager<br>Jim Halpert]
    IM[inventory_manager<br>Darryl Philbin]
    VW[viewer<br>Pam Beesly]
    DM2[demo<br>Ryan Howard]

    SA --> AD
    AD --> DM
    AD --> IM
    AD --> VW
    AD --> DM2

    P1([view_shipments])
    P2([create_shipment])
    P3([manage_shipments])
    P4([view_analytics])
    P5([view_inventory])
    P6([manage_inventory])
    P7([view_notifications])
    P8([manage_users])

    SA -.->|all| P1
    SA -.->|all| P2
    SA -.->|all| P3
    SA -.->|all| P4
    SA -.->|all| P5
    SA -.->|all| P6
    SA -.->|all| P7
    SA -.->|all| P8
    AD -.-> P1
    AD -.-> P2
    AD -.-> P3
    AD -.-> P4
    AD -.-> P5
    AD -.-> P6
    AD -.-> P7
    DM -.-> P1
    DM -.-> P2
    DM -.-> P3
    DM -.-> P7
    IM -.-> P1
    IM -.-> P5
    IM -.-> P6
    IM -.-> P7
    VW -.-> P1
    VW -.-> P4
    VW -.-> P5
    VW -.-> P7
    DM2 -.-> P1
    DM2 -.-> P5
    DM2 -.-> P7
```

---

## Shipments Database Schema (CP1)

```mermaid
erDiagram
    USERS {
        text id PK
        text email UK
        text password_hash
        text name
        text role
        boolean is_active
        timestamptz created_at
        timestamptz last_login
    }

    VEHICLES {
        text id PK
        text license_plate UK
        text model
        text driver_name
        text status
        real lat
        real lng
        text last_updated
    }

    SHIPMENTS {
        text id PK
        text tracking_number UK
        text customer_name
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
        text estimated_delivery
        text actual_delivery
        text created_at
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

    VEHICLES ||--o{ SHIPMENTS : carries
    SHIPMENTS ||--o{ SHIPMENT_HISTORY : logs
```

---

## Inventory Intelligence Schema (CP2)

```mermaid
erDiagram
    INVENTORY_PRODUCTS {
        text id PK
        text name
        text sku UK
        text category
        integer current_stock
        integer min_stock
        integer safety_stock
        integer max_stock
        integer reorder_quantity
        integer lead_time_days
        real unit_cost
        text warehouse_location
    }

    INVENTORY_MOVEMENTS {
        integer id PK
        text product_id FK
        text movement_type
        integer quantity
        text reference_type
        text notes
        text performed_by
        text created_at
    }

    RESTOCK_RECOMMENDATIONS {
        integer id PK
        text product_id FK
        integer recommended_quantity
        text urgency
        real days_until_stockout
        integer reorder_point
        real daily_consumption_rate
        text status
        text created_at
    }

    INVENTORY_PRODUCTS ||--o{ INVENTORY_MOVEMENTS : records
    INVENTORY_PRODUCTS ||--o{ RESTOCK_RECOMMENDATIONS : generates
```

---

## Inventory Forecast Algorithm (ROP)

```mermaid
flowchart TD
    A[Product record loaded] --> B[Query last 30 days outbound movements]
    B --> C{Any outbound?}
    C -->|No| D[daily_rate = 0<br>days_to_stockout = null]
    C -->|Yes| E[daily_rate = SUM qty / 30]
    E --> F[reorder_point = CEIL daily_rate × lead_time_days + safety_stock]
    F --> G[days_to_stockout = FLOOR current_stock / daily_rate]
    D --> H{Risk classification}
    G --> H
    H -->|current_stock ≤ safety_stock| I[CRITICAL 🔴]
    H -->|current_stock ≤ reorder_point| J[WARNING 🟡]
    H -->|above reorder point| K[OK 🟢]
    I --> L[Generate restock recommendation]
    J --> L
    K --> M[No action needed]
    L --> N[urgency = critical / high / medium / low<br>based on days_to_stockout]
```

---

## Dual-Mode DB Adapter

```mermaid
flowchart LR
    ENV{DATABASE_URL?} -->|starts with postgres| NE[Neon HTTP driver<br>@neondatabase/serverless]
    ENV -->|file path or unset| SQ[better-sqlite3<br>synchronous, file-based]

    NE --> Q1[query T]
    SQ --> Q1

    Q1 --> NORM{SQLite?}
    NORM -->|Yes| FIX[Normalise SQL:<br>$1 → ?\nILIKE → LIKE\nNOW → datetime now\n::int casts removed]
    NORM -->|No| PASS[Pass SQL unchanged]
    FIX --> RUN[Execute]
    PASS --> RUN
    RUN --> ROWS[Return rows as T]
```

---

## Deployment Pipeline

```mermaid
graph LR
    DEV[Local Dev<br>next dev :3000<br>SQLite] -->|git push| GH[GitHub main branch]
    GH -->|webhook| VCL[Vercel Build<br>next build]
    VCL -->|success| PROD[Production<br>exceptions-hackathon.vercel.app<br>Neon PostgreSQL]
    VCL -->|first deploy| SEED[Auto-seed Neon DB<br>6 demo users + sample data]
    SEED --> PROD
```

---

## Component Architecture (Dashboard)

```mermaid
graph TD
    LAY[app/layout.tsx<br>DevLensWrapper context] --> PAGE[app/page.tsx]
    PAGE --> DASH[Dashboard.tsx<br>8-section shell]

    DASH --> HDR[Header<br>CP1/CP2/CP3/CP4 + Demo Tour triggers]
    DASH --> NAV[Office Nav<br>11 sections incl. CP3 + CP4]

    HDR --> NOTIF[NotificationBell<br>30s polling]
    HDR --> LOGOUT[LogoutButton]

    DASH --> REC[Reception<br>KPI tiles + hero]
    DASH --> BULL[Bullpen<br>staff overview]
    DASH --> MGR[Manager's Office<br>analytics charts]
    DASH --> CONF[Conference Room<br>AnalyticsPanel]
    DASH --> WH[Warehouse<br>LiveMap Leaflet.js]
    DASH --> DISP[Dispatch Desk<br>ShipmentTable + modal]
    DASH --> STOCK[Stockroom<br>5-tab inventory predictor]
    DASH --> ADMIN[Admin Office<br>user management]

    CONF --> ANA[AnalyticsPanel]
    DISP --> SHT[ShipmentTable]
    SHT --> MODAL[ShipmentModal]
    STOCK --> SINV[StockroomSection<br>Overview · Products<br>Forecast · Restock · Movements]
    DASH --> PROC[Procurement<br>SupplierSection · CP3]
    DASH --> SWH[Smart Warehouse<br>SmartWarehouseSection · CP4]
    DASH --> RTE[Route Planner<br>RouteOptimizerSection · CP4]

    PROC --> SSCORE[Supplier Scorecards<br>tier A–D · Bayesian shrinkage]
    SWH --> ZONES[3-Zone Health Gauge<br>+ Automated Alerts]
    RTE --> TSP[Nearest-Neighbour TSP<br>Haversine · Priority weights]

    LAY --> DL[DevLens Inspector]
    LAY --> TOUR[TourOverlay<br>CP1/CP2/CP3/CP4 + Demo tours]
```

---

## DevLens & Dev-Ultra (CP2 Tooling)

```mermaid
graph TD
    CTX["DevLensContext — Provider"] --> INS["Inspector mode — click any element"]
    CTX --> TOUR["Tour mode — CP1 and CP2 10-step guides"]
    CTX --> BAN["DevLensBanner — bottom status bar"]

    INS --> REG["registry.ts — 35+ element definitions"]
    REG --> PANEL["InspectorPanel drawer — component, API, design decisions, file insights"]

    TOUR --> TO["TourOverlay.tsx — spotlight + step card"]
    TOUR --> TOURS["tours.ts — step definitions + CSS selectors"]
    TO --> DOM["getBoundingClientRect — 300ms poll"]

    DU["dev-ultra — password-protected"] --> FC["DevUltraClient — VS Code-like explorer"]
    FC --> FT["File tree sidebar — api/dev-ultra/files"]
    FC --> ED["Editor pane — custom tokenizer"]
    FC --> AR["Architecture tab — Mermaid diagrams"]
    FC --> FI["Insights panel — fileInsights.ts — 30+ files annotated"]
```

---

| Layer | Technology | Why |
|---|---|---|
| Framework | Next.js 15 App Router | RSC for server-side data, file-system routing, Edge middleware |
| Language | TypeScript strict | Generic `query<T>` across both DB drivers; catches null bugs locally |
| Database (local) | better-sqlite3 | Synchronous, zero-setup, no Docker needed |
| Database (Vercel) | Neon PostgreSQL serverless | Only PG driver that works over HTTP from Vercel functions |
| Auth | jose + bcryptjs | jose runs in Edge runtime; bcryptjs has no native binaries |
| Map | Leaflet.js + react-leaflet | Open source, no API key, OpenStreetMap tiles |
| Styling | Tailwind CSS + CSS custom properties | Utility classes for layout; `--qp-*` tokens for brand colours |
| Deployment | Vercel | Zero-config Next.js, edge middleware, free Neon integration |

---

## CP4 — Integrated Data Flow

All four checkpoints share the same SQLite/Neon database and feed into CP4's Smart Warehouse and Route Optimizer:

```mermaid
graph TD
  subgraph CP1["CP1 — Shipment Tracking"]
    S[shipments table] --> |lat/lng + status| RO[Route Optimizer]
    S --> |status metrics| KPI[KPI Dashboard]
  end

  subgraph CP2["CP2 — Inventory Forecast"]
    INV[inventory table] --> |stock levels| WH[Smart Warehouse]
    INV --> |forecast data| RESTOCK[Restock Recs]
  end

  subgraph CP3["CP3 — Supplier Scorecards"]
    DEL[supplier_deliveries] --> |reliability scores| SCORE[Scorecard Engine]
    SCORE --> |best supplier| WH
    SCORE --> |tier/confidence| RESTOCK
  end

  subgraph CP4["CP4 — Smart Warehouse + Route Optimizer"]
    WH --> |zone health| ALERT[Alert Feed]
    WH --> |health score| GAUGE[Health Gauge]
    RO --> |TSP sequence| ROUTE[Optimized Route]
    ROUTE --> |distance savings| VIZ[Route Visualization]
  end

  DB[(SQLite / Neon)] --> S
  DB --> INV
  DB --> DEL
```
