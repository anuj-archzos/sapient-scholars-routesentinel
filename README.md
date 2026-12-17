# RouteSentinel

**Intelligent Shipment Operations and Tracking**  
SAPIENT SCHOLARS — Team 11 | EXCEPTIONS 2026

## Overview

RouteSentinel is a real-time logistics dashboard for tracking paper shipments, inspired by the Dunder Mifflin supply-chain scenario.

## Features

- Live operations dashboard with shipment statistics
- Create, update, and track shipments through their full lifecycle
- Interactive map with real OpenStreetMap geography
- Simulated vehicle movement (clearly labelled)
- Timestamped tracking history for every shipment
- Search and filter shipments
- Persistent SQLite database

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- MapLibre GL JS + OpenStreetMap
- better-sqlite3
- ESLint

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| DATABASE_URL | ./data/routesentinel.db | SQLite database path |
| NEXT_PUBLIC_APP_NAME | RouteSentinel | App name |
| NEXT_PUBLIC_TEAM_NUMBER | 11 | Team number |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/shipments | List shipments (filter: status, search) |
| POST | /api/shipments | Create shipment |
| GET | /api/shipments/:id | Get shipment with history |
| PATCH | /api/shipments/:id | Update shipment |
| GET | /api/vehicles | List vehicles |
| GET | /api/stats | Dashboard statistics |
| POST | /api/simulate | Advance vehicle simulation |

## Testing

```bash
npm run lint
npm run build
npm run dev  # then verify manually
```

## Known Limitations

- Vehicle routing uses straight-line interpolation, not actual road geometry
- No authentication/multi-user support
- SQLite not suitable for production scale (PostgreSQL migration path is designed in)

## Data Disclaimer

All vehicle positions are **SIMULATED**. No real GPS data is used.
