<div align="center">

<img src="public/assets/branding/schrute-logistics-banner.svg" alt="The Schrute Logistics — Bears. Beets. Deliveries." width="100%">

<br/>

<img src="public/assets/branding/quillmont-mark.svg" alt="Quillmont" height="48">

<h1>RouteSentinel</h1>
<p><strong>Operational intelligence for Quillmont Paper Co.</strong></p>
<p><em>Shipment tracking. Inventory prediction. No excuses for running out of paper.</em></p>

<br/>

[![Next.js](https://img.shields.io/badge/Next.js_15-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Neon PostgreSQL](https://img.shields.io/badge/Neon_PostgreSQL-00E699?style=flat-square&logo=postgresql&logoColor=black)](https://neon.tech)
[![Vercel](https://img.shields.io/badge/Vercel-black?style=flat-square&logo=vercel)](https://vercel.com)
[![EXCEPTIONS 2026](https://img.shields.io/badge/EXCEPTIONS_2026-Path_04-3F5A40?style=flat-square)](https://github.com/anuj-archzos/sapient-scholars-routesentinel)

</div>

---

## Operations Command Centre

> Every link below goes somewhere real. No placeholders.

| Resource | Link | Purpose |
|----------|------|---------|
| **Production App** | [exceptions-hackathon.vercel.app](https://exceptions-hackathon.vercel.app) | Live application |
| **GitHub Repository** | [anuj-archzos/sapient-scholars-routesentinel](https://github.com/anuj-archzos/sapient-scholars-routesentinel) | Source code |
| **Vercel Dashboard** | [vercel.com/anuj-archzos-projects/exceptions-hackathon](https://vercel.com/anuj-archzos-projects/exceptions-hackathon) | Deployments, build logs, env config |
| **Neon PostgreSQL Console** | [console.neon.tech — super-rice-50344139](https://console.neon.tech/app/projects/super-rice-50344139/branches/br-purple-silence-aw15pzgv) | Database project & branch management |
| **Commit History** | [github.com/.../commits/main](https://github.com/anuj-archzos/sapient-scholars-routesentinel/commits/main) | Full commit log |
| **Pull Requests** | [github.com/.../pulls](https://github.com/anuj-archzos/sapient-scholars-routesentinel/pulls?q=is%3Apr+is%3Aclosed) | 9 merged PRs, one per contributor feature |

---

## The Story

> *"The business is paper. The responsibility is delivery. The philosophy is simple: every shipment has a location, every location has a timestamp, and every shortage deserves an explanation."*

### Episode 01 — The Shipment Tracker

The first problem at Quillmont Paper Co. was deceptively simple:

**"Where is the paper?"**

No one knew. Shipments left the Scranton warehouse and disappeared into a void of optimistic spreadsheets and unanswered phone calls. Customers called asking for tracking numbers. The tracking numbers went to voicemail.

Checkpoint 1 fixed this. RouteSentinel became the operational backbone for every paper shipment that left the building:

- **10-phase shipment lifecycle** — Order Received → Confirmed → Packed → Ready → Loading → Dispatched → In Transit → Near Destination → Out for Delivery → Delivered
- **Live shipment dashboard** — search, filter by status, sort by priority, view by vehicle
- **Shipment timeline** — every status change with timestamp, location and notes
- **KPI cards** — total shipments, active deliveries, vehicles out, delayed count
- **Analytics panel** — status breakdown, delivery success rate, top routes, priority mix
- **Exception notifications** — bell icon surfaces delayed shipments without table scanning
- **MapLibre live map** — vehicle positions overlaid on real OpenStreetMap tiles

The system was live. Shipments were tracked. Customers stopped calling.

---

### Episode 02 — The Inventory Predictor

The second problem arrived the following Tuesday.

**"We know where the paper is. But will there be enough paper tomorrow?"**

A warehouse full of tracked outbound shipments, with no visibility into whether the shelves would have anything to ship next week. Quillmont had solved the *last mile*. They had completely ignored the *first ream*.

Checkpoint 2 extended RouteSentinel into an inventory intelligence system:

- **8 Quillmont product SKUs** tracked across warehouse locations
- **Stock movements** recorded for every inbound, outbound, adjustment and return
- **Shortage forecasting** using a Reorder Point model (explained below)
- **Risk classification** — Critical / Warning / OK per product, recalculated on demand
- **Restocking recommendations** — generated automatically for at-risk products, with approve / dismiss workflow
- **Stockroom section** — eighth department added to the office navigation with five sub-tabs: Overview, Products, Forecast, Recommendations, Movement History

The two checkpoints are not separate applications. Checkpoint 2 sits on top of Checkpoint 1. The same database, the same adapter, the same office navigation. The Stockroom is just one more department.

---

### The Road Ahead

Quillmont is no longer merely tracking deliveries. The operational system can now anticipate supply problems before they become business problems.

Planned for future iterations *(not yet built)*:

- Automatic inventory deduction when a shipment is dispatched
- Supplier management and lead time variance tracking
- WebSocket real-time stock level updates
- Demand forecasting using time-series modelling
- Webhook alerts when stock crosses the reorder threshold
- PostgreSQL schema migrations for safe evolution

---

## Checkpoint Progression

```
┌─────────────────────────────────────────────────────────────────┐
│  CHECKPOINT 1 — Shipment Visibility                             │
│  "Where is our paper?"                                          │
│                                                                 │
│  ✓ Shipment CRUD with 10-phase lifecycle                        │
│  ✓ Live map, timeline, search, analytics, notifications         │
│  ✓ SQLite (local) + Neon PostgreSQL (production)               │
└──────────────────────────┬──────────────────────────────────────┘
                           │  extends →
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  CHECKPOINT 2 — Inventory Intelligence                          │
│  "Will we run out, and what should we reorder?"                 │
│                                                                 │
│  ✓ 3 new tables: products, movements, recommendations           │
│  ✓ Reorder Point forecasting with safety stock model           │
│  ✓ Shortage predictions with days-to-stockout                   │
│  ✓ Restocking recommendations, approve / dismiss workflow       │
│  ✓ Stockroom section in the same office dashboard              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Forecasting Methodology

The shortage prediction uses a **Reorder Point (ROP)** model — transparent, explainable, deterministic.

```
Daily consumption rate  =  outbound units (last 30 days) ÷ 30
Reorder point           =  (daily rate × lead time days) + safety stock
Days until stockout     =  current stock ÷ daily rate
```

**Risk classification:**

| Level | Condition |
|-------|-----------|
| `critical` | current stock ≤ safety stock |
| `warning` | current stock ≤ reorder point |
| `ok` | current stock > reorder point |

**Example — Quillmont Recycled Bond (QP-RECY-BND):**

```
Current stock:        67 reams
Outbound (30 days):  115 reams  →  daily rate = 115 ÷ 30 = 3.83/day
Safety stock:        120 reams
Lead time:           7 days
Reorder point:       (3.83 × 7) + 120 = 147 reams

Stock (67) < Safety stock (120)  →  CRITICAL
Days until stockout: 67 ÷ 3.83  ≈  17 days
Recommended reorder: max_stock − current_stock = 1200 − 67 = 1133 reams
```

The model uses actual movement records from the `inventory_movements` table. No historical data is fabricated or hidden from the calculation.

---

## Architecture

```mermaid
graph TB
    subgraph Client["Browser"]
        UI[Next.js App Router]
        Map[MapLibre GL Map]
    end

    subgraph API["Vercel Serverless Functions"]
        S[/api/shipments]
        I[/api/inventory]
        F[/api/inventory/forecast]
        R[/api/inventory/restock]
        A[/api/analytics]
        N[/api/notifications]
    end

    subgraph Adapter["DB Adapter — src/lib/db.ts"]
        SQLite[(SQLite\nlocal dev)]
        Neon[(Neon PostgreSQL\nproduction)]
    end

    UI --> API
    API --> Adapter
    Adapter -->|DATABASE_URL = ./data/*.db| SQLite
    Adapter -->|DATABASE_URL = postgresql://| Neon
```

### Database Schema

| Table | Purpose |
|-------|---------|
| `shipments` | Full shipment records with 10-phase lifecycle |
| `shipment_history` | Per-status-change events with location and timestamp |
| `vehicles` | Fleet vehicles with driver and position |
| `inventory_products` | 8 Quillmont SKUs — stock levels, thresholds, lead times |
| `inventory_movements` | Every stock in/out event (inbound/outbound/adjustment/return) |
| `restock_recommendations` | Generated shortage alerts with approve/dismiss status |

### Dual-Mode DB Adapter

The same application code runs against SQLite locally and Neon PostgreSQL on Vercel. `src/lib/db.ts` normalises PostgreSQL-style SQL for SQLite at runtime — `$1/$2` → `?`, `::int` → stripped, `NOW()` → `datetime('now')`.

> See [ARCHITECTURE.md](ARCHITECTURE.md) for full Mermaid diagrams: component tree, request flow sequence, deployment topology.

---

## API Reference

### Checkpoint 1 — Shipment Tracking

| Method | Route | Description |
|--------|-------|-------------|
| GET/POST | `/api/shipments` | List (search + filter) or create shipment |
| GET/PATCH | `/api/shipments/[id]` | Detail + history, or update status |
| GET | `/api/vehicles` | Fleet vehicles with positions |
| GET | `/api/stats` | Dashboard KPIs |
| GET | `/api/analytics` | Status breakdown, routes, delivery rate |
| GET | `/api/notifications` | Delayed and OFD alerts |

### Checkpoint 2 — Inventory Predictor

| Method | Route | Description |
|--------|-------|-------------|
| GET/POST | `/api/inventory` | All products with forecast, or create product |
| GET/PATCH | `/api/inventory/[id]` | Product detail + movements, or adjust |
| GET | `/api/inventory/forecast` | Shortage predictions for all 8 products |
| GET/POST | `/api/inventory/movements` | Movement history or record manual movement |
| GET/POST | `/api/inventory/restock` | Recommendations list or generate new batch |
| PATCH | `/api/inventory/restock/[id]` | Approve / dismiss a recommendation |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 App Router |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS + Quillmont CSS design tokens |
| Map | MapLibre GL JS + OpenStreetMap |
| Database (local) | SQLite via better-sqlite3 |
| Database (production) | Neon PostgreSQL via @neondatabase/serverless |
| Deployment | Vercel |

---

## The Scranton-to-Warehouse Operational Walkthrough

*Repeatable demo path for judges. No database editing required.*

1. Open [exceptions-hackathon.vercel.app](https://exceptions-hackathon.vercel.app) — the Quillmont Paper Co. dashboard loads.
2. **Reception** — KPI cards: total shipments, active, delivered, delayed, vehicles out.
3. **Dispatch** — search by tracking number or customer. Use status filter chips.
4. **Click a shipment** — 10-phase progress slider shows current lifecycle position. Click any phase dot to advance it.
5. **Shipment modal → Timeline** — every status change with timestamp, location and notes.
6. **Conference Room** — AnalyticsPanel: delivery success rate, status breakdown, top routes, priority mix.
7. **Notifications bell** (header) — delayed shipments and OFD alerts without table scanning.
8. **Stockroom** — eighth nav item. Overview tab shows KPI cards: critical/warning/ok product counts.
9. **Forecast tab** — Recycled Bond: 67 reams, 17 days to stockout, CRITICAL. Calculation shown inline.
10. **Recommendations tab** — restock recommendation for Recycled Bond. Click Approve or Dismiss.
11. **Products tab** — stock adjustment modal. Record a manual inbound movement. Watch risk level update.

---

## Local Setup

```bash
git clone https://github.com/anuj-archzos/sapient-scholars-routesentinel.git
cd sapient-scholars-routesentinel
npm install
cp .env.example .env.local   # DATABASE_URL defaults to ./data/routesentinel.db
npm run dev                   # → http://localhost:3000
```

SQLite database is created and seeded automatically on first request. No manual migration steps.

```bash
npm run build   # production build check
npm run lint    # lint check
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel + Neon setup, branch strategy and environment variable reference.

---

## Team

**Sapient Scholars — Team 11**  
EXCEPTIONS 2026 · Path 04: The Shipment Tracker → The Inventory Predictor

### Built together. Committed individually.

Every feature was developed on an isolated branch, submitted as a pull request and merged through the standard Git workflow. Nine pull requests. Four contributors. The commit history is verifiable at the link above.

<br/>

| Contributor | Institution | Work |
|-------------|-------------|------|
| **Anuj Dwivedi** | — | Architecture, dual-mode DB adapter, Quillmont theme, 10-phase lifecycle, Neon integration, deployment |
| **Chetana U** | Bangalore Institute of Technology, VTU | PR#1 Shipment timeline · PR#4 Architecture docs · PR#7 Inventory DB schema |
| **Arpitha V** | Bangalore Institute of Technology | PR#2 KPI cards + activity feed · PR#5 Analytics API · PR#8 Forecasting API (6 endpoints) |
| **Bhavana S** | Visvesvaraya Technological University | PR#3 Search + filter bar · PR#6 Notification bell · PR#9 Stockroom UI |

GitHub: [@anuj-archzos](https://github.com/anuj-archzos) · [@Chetana-Umashankar](https://github.com/Chetana-Umashankar) · [@06ARPITHA](https://github.com/06ARPITHA) · [@Bhavana17-Srinivas](https://github.com/Bhavana17-Srinivas)

---

<div align="center">

<img src="public/assets/branding/worlds-best-team-badge.svg" alt="World's Best Team" height="72">

<br/><br/>

*"Identity theft is not a delivery strategy. Neither is running out of paper."*

<br/>

**The Schrute Logistics** · Sapient Scholars · Team 11 · EXCEPTIONS 2026

[exceptions-hackathon.vercel.app](https://exceptions-hackathon.vercel.app) · [GitHub Repository](https://github.com/anuj-archzos/sapient-scholars-routesentinel)

</div>
