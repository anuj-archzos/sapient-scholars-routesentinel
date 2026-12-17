# THE SCHRUTE LOGISTICS

### Bears. Beets. Deliveries.

> *An operationally disciplined paper-shipment tracking system. Because a shipment without tracking is just a box wandering through the wilderness.*

![The Schrute Logistics Banner](/public/assets/branding/schrute-logistics-banner.svg)

---

Welcome to **Quillmont Paper Co.** Our business is paper. Our reputation is delivery. Our operational philosophy is simple: every shipment has a location, every location has a timestamp, and every delay deserves an explanation.

**RouteSentinel** is the logistics intelligence platform powering Quillmont's Scranton branch operations. Built for EXCEPTIONS 2026 — Branch Wars: Code Edition, Path 04.

---

## The Problem

The Dunder Mifflin supply chain was a disaster. Shipments arrived late, went missing, or simply ceased to exist as traceable entities. No one knew where the paper was. No one knew when it would arrive. Michael kept asking Dwight for updates. Dwight kept saying everything was under control. It was not under control.

**RouteSentinel** fixes this.

---

## What It Does

A real-time shipment operations dashboard for a paper company that actually cares about operational efficiency:

- **Live Operations Dashboard** — total shipments, active vehicles, deliveries, delays, all from real data
- **Shipment Lifecycle Tracking** — 10-phase progress slider from Order Received through Delivered
- **Interactive Map** — real OpenStreetMap geography, vehicle markers, origin/destination pins
- **Full CRUD** — create, update, search, filter and inspect every shipment
- **Office Navigation** — seven interconnected workspace sections (Reception, Bullpen, Manager's Office, Conference Room, Warehouse, Dispatch, Live Tracking)
- **Quillmont Identity** — original Quillmont Paper Co. SVG artwork throughout
- **Persistent Database** — SQLite locally, Neon PostgreSQL on Vercel

---

## Features

| Feature | Status |
|---------|--------|
| Operations dashboard with live stats | ✅ |
| Create / update / delete shipments | ✅ |
| 10-phase shipment progress slider | ✅ |
| Search by ID, product, origin, destination | ✅ |
| Filter by shipment status (chip UI) | ✅ |
| Shipment detail modal with timeline history | ✅ |
| Interactive map (MapLibre + OpenStreetMap) | ✅ |
| Quillmont office theme + 77 SVG assets | ✅ |
| Mobile-responsive navigation | ✅ |
| SQLite (local) + Neon PostgreSQL (Vercel) | ✅ |
| Four-contributor Git history | ✅ |

---

## Technology Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + Quillmont design tokens |
| Database (local) | SQLite via better-sqlite3 |
| Database (deployed) | Neon PostgreSQL |
| Maps | MapLibre GL JS + OpenStreetMap |
| Deployment | Vercel |
| Version control | GitHub |

---

## Deployment Environments

| Environment | Branch | URL |
|-------------|--------|-----|
| Production | `main` | _See Vercel dashboard_ |
| Staging | `staging` | _Preview deployment_ |
| Development | `develop` | _Preview deployment_ |

---

## Local Installation

```bash
git clone https://github.com/anuj-archzos/sapient-scholars-routesentinel.git
cd sapient-scholars-routesentinel
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

No external services required for local development. The SQLite database is created automatically on first run.

---

## Environment Variables

| Variable | Local | Vercel |
|----------|-------|--------|
| `DATABASE_URL` | `./data/routesentinel.db` | Neon connection string |
| `NEXT_PUBLIC_APP_NAME` | `RouteSentinel` | `RouteSentinel` |
| `NEXT_PUBLIC_TEAM_NUMBER` | `11` | `11` |

The app auto-detects SQLite vs Neon based on whether `DATABASE_URL` starts with `postgresql://`.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/shipments` | List shipments (`?status=`, `?search=`) |
| `POST` | `/api/shipments` | Create shipment |
| `GET` | `/api/shipments/:id` | Get shipment + history |
| `PATCH` | `/api/shipments/:id` | Update status / location |
| `GET` | `/api/vehicles` | List vehicles |
| `GET` | `/api/stats` | Dashboard statistics |
| `POST` | `/api/simulate` | Advance vehicle simulation tick |

---

## Database Design

```
vehicles          shipments              shipment_history
─────────         ─────────────────      ────────────────
id (PK)           id (PK)                id (PK)
name              tracking_number        shipment_id (FK)
type              product                status
status            quantity               notes
current_lat       origin / _lat / _lng   lat / lng
current_lng       destination / ...      created_at
created_at        current_lat / lng
                  status
                  priority
                  vehicle_id (FK)
                  expected_delivery
                  created_at / updated_at
```

---

## Simulation

Vehicle positions are **SIMULATED**. No real GPS data is used or implied.

The simulation moves vehicles 8% toward their destination per tick. The 10-phase progress slider in each shipment's detail view gives operators manual control over shipment status at any phase.

---

## Team

**Team:** SAPIENT SCHOLARS  
**Project:** THE SCHRUTE LOGISTICS  
**Event:** EXCEPTIONS 2026 — Branch Wars: Code Edition  
**Team Number:** 11

| Contributor | Role | GitHub |
|-------------|------|--------|
| Anuj Dwivedi | Architecture, DB, APIs, map, integration | anuj-archzos |
| Chetana U | Shipment timeline component | Chetana-Umashankar |
| Arpitha V | Dashboard KPI cards & activity feed | 06ARPITHA |
| Bhavana S | Search & filter bar | Bhavana17-Srinivas |

See [TEAM_CONTRIBUTIONS.md](./TEAM_CONTRIBUTIONS.md) for detailed contribution records.

---

## Asset Attribution

Office illustrations, branding, icons and design tokens are **original artwork** created for this project. No third-party characters, logos or copyrighted assets are used. "Quillmont Paper Co." is a fictional company invented for this project.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

---

*Identity theft is not a delivery strategy.*
