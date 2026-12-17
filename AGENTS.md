# AGENTS.md — RouteSentinel AI Agent Instructions

## Project Context

RouteSentinel is a real-time shipment tracking system built for EXCEPTIONS 2026 (Path 04).
Team: SAPIENT SCHOLARS (Team 11).

## Architecture

- Next.js App Router with TypeScript
- SQLite (better-sqlite3) via `src/lib/db.ts`
- API routes in `src/app/api/`
- React components in `src/components/`
- Types in `src/types/index.ts`

## Coding Conventions

- TypeScript strict mode
- No `any` where avoidable
- Tailwind for all styling
- No separate CSS files except globals.css
- API responses: always JSON, include error field on failure

## Repository Rules

- Branch: main (keep it buildable)
- Never commit `.env.local` or `data/*.db`
- Never copy code from other teams
- Never claim simulated data is real GPS

## Testing Requirements

- Run `npm run build` before each commit
- Run `npm run lint` before each commit

## Data Integrity

All vehicle positions marked as [SIMULATED]. No real GPS. No fabricated test results.

## Future Extensions (Checkpoint 2+)

Planned extension points (do not implement in Checkpoint 1):
- `/api/incidents` for AI-detected disruptions
- `/api/routes/optimize` for route optimization
- WebSocket upgrade for true real-time
- PostgreSQL migration via db abstraction layer
