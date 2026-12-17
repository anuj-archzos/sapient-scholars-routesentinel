# Team Contributions — SAPIENT SCHOLARS

**Event:** EXCEPTIONS 2026 — Branch Wars: Code Edition
**Team:** SAPIENT SCHOLARS (Team 11)

| Contributor | GitHub | Branch | PR | Work |
|-------------|--------|--------|----|------|
| Chetana U | Chetana-Umashankar | feature/chetana-shipment-timeline | #1 (merged) | ShipmentTimeline visual history component |
| Arpitha V | 06ARPITHA | feature/arpitha-dashboard | #2 (merged) | KpiCard + RecentActivity dashboard components |
| Bhavana S | Bhavana17-Srinivas | feature/bhavana-shipment-search | #3 (merged) | SearchFilterBar advanced search component |
| Anuj Dwivedi | anuj-archzos | main | — | Architecture, DB, APIs, map, office theme, integration |

## Contribution Details

### Chetana U — Shipment Timeline
- **File:** `src/components/ShipmentTimeline.tsx`
- **What it does:** Renders each shipment's tracking history as a vertical timeline with colour-coded status dots, icons, timestamps, notes and coordinates.
- **Integrated into:** Shipment detail modal, replacing the flat history list.

### Arpitha V — Dashboard KPI Cards & Activity Feed
- **Files:** `src/components/KpiCard.tsx`, `src/components/RecentActivity.tsx`
- **What it does:** KpiCard is a reusable stat tile with icon, value, label and trend indicator. RecentActivity shows a live feed of the last 5 shipment status changes.
- **Integrated into:** Reception dashboard section.

### Bhavana S — Advanced Search & Filter Bar
- **File:** `src/components/SearchFilterBar.tsx`
- **What it does:** Compound search and filter component with text search, quick-filter status chips, a More dropdown, live result count and clear-all button.
- **Integrated into:** Dispatch section, replacing the basic input/select.

### Anuj Dwivedi — Core Engineering
- Next.js App Router architecture
- SQLite database schema and seeding (`src/lib/db.ts`)
- All API routes (`src/app/api/`)
- Quillmont office theme and 7-section navigation
- MapLibre GL JS map with OpenStreetMap tiles
- 10-phase shipment progress slider
- System integration of all teammate contributions
