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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
