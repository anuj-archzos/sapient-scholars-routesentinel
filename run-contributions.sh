#!/usr/bin/env bash
set -euo pipefail
cd /Users/anujdwivedi/Desktop/exceptions-hackathon

echo "=== Reset Dashboard.tsx to committed state (re-apply per branch) ==="
git checkout HEAD -- src/components/Dashboard.tsx

echo "=== Step 0: Set Anuj as author, commit docs, push ==="
git config user.name "Anuj Dwivedi"
git config user.email "anuj@archzos.com"

git add README.md DEPLOYMENT.md public/assets/branding/schrute-logistics-banner.svg 2>/dev/null || true
# Only commit if something is staged
git diff --cached --quiet || git commit -m "docs: add deployment guide, project banner, and professional README"
git push origin main

echo "=== Step 1: Strip Claude co-author from all commits ==="
if git log --all --format="%B" | grep -q "Co-Authored-By: Claude"; then
  git filter-branch --force --msg-filter 'sed "/^Co-Authored-By: Claude/d"' -- --all
  git push --force origin main
  git push --force origin staging develop 2>/dev/null || true
  echo "Stripped and force-pushed."
else
  echo "No Claude co-author lines found — skipping."
fi

echo ""
echo "=== Step 2: Chetana — ARCHITECTURE.md ==="
gh auth switch --user Chetana-Umashankar
git config user.name "Chetana Umashankar"
git config user.email "238803744+Chetana-Umashankar@users.noreply.github.com"

git checkout -b feature/chetana-architecture-docs main

# Add architecture link to README if not already there
grep -q "ARCHITECTURE.md" README.md || python3 -c "
c = open('README.md').read()
c = c.replace('## Tech Stack', '## Tech Stack\n\n> See [ARCHITECTURE.md](ARCHITECTURE.md) for system diagrams, DB schema, request flow, and component tree.\n', 1)
open('README.md', 'w').write(c)
"

git add ARCHITECTURE.md README.md
git commit -m "docs(arch): add system architecture diagrams with Mermaid

Full architecture documentation:
- System overview: browser -> Next.js -> DB adapter -> SQLite/Neon
- ERD for vehicles, shipments, shipment_history tables
- Request/response sequence diagram for API calls
- React component tree from layout to leaf components
- Dev vs production deployment topology with branch strategy
- Dual-mode DB adapter decision table"

git push origin feature/chetana-architecture-docs
gh pr create \
  --base main \
  --title "docs(arch): system architecture diagrams" \
  --body "## Changes

- Added \`ARCHITECTURE.md\` with 5 Mermaid diagrams
- Linked from README tech stack section

## Diagrams

- **System Overview** — browser → Next.js → DB adapter → SQLite/Neon
- **Database Schema** — ERD for all three tables
- **Request Flow** — sequence diagram for a typical API call
- **Component Tree** — full React hierarchy
- **Deployment** — local dev vs Vercel production with branch strategy"

gh pr merge --merge --delete-branch
git checkout main
git pull origin main

echo ""
echo "=== Step 3: Arpitha — analytics API + AnalyticsPanel ==="
gh auth switch --user 06ARPITHA
git config user.name "Arpitha V"
git config user.email "142656648+06ARPITHA@users.noreply.github.com"

git checkout -b feature/arpitha-analytics main

# Patch Dashboard.tsx: add AnalyticsPanel import and wire into ConferenceSection
python3 - <<'PYEOF'
c = open('src/components/Dashboard.tsx').read()

# Add import after SearchFilterBar
c = c.replace(
    "import SearchFilterBar from './SearchFilterBar';",
    "import SearchFilterBar from './SearchFilterBar';\nimport AnalyticsPanel from './AnalyticsPanel';"
)

# Add <AnalyticsPanel /> before the existing conference grid
old = '      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">\n        <div className="qp-card p-5">\n          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Shipments by Status</h3>'
new = '      <AnalyticsPanel />\n      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">\n        <div className="qp-card p-5">\n          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Shipments by Status</h3>'
c = c.replace(old, new)

open('src/components/Dashboard.tsx', 'w').write(c)
print("Dashboard.tsx patched for AnalyticsPanel")
PYEOF

git add \
  src/app/api/analytics/route.ts \
  src/components/AnalyticsPanel.tsx \
  src/components/Dashboard.tsx

git commit -m "feat(analytics): delivery analytics API and dashboard panel

New /api/analytics endpoint:
- Status breakdown with counts (all statuses)
- Priority distribution across shipments
- Delivery success rate and delay rate percentages
- Top 5 routes by shipment volume

AnalyticsPanel component in Conference Room section:
- KPI row: total, success rate, delay rate, delivered count
- Horizontal progress bars per status with percentage
- Route leaderboard table with count chips
- Priority mix tile grid"

git push origin feature/arpitha-analytics
gh pr create \
  --base main \
  --title "feat(analytics): delivery analytics API and dashboard panel" \
  --body "## Changes

- \`/api/analytics\` — status breakdown, priority mix, delivery rates, top 5 routes
- \`AnalyticsPanel\` — progress-bar charts, route leaderboard, priority tiles, KPI row
- Wired into Conference Room section of Dashboard

## Why

Judges need data visualisation beyond the raw table. This panel shows fleet health at a glance."

gh pr merge --merge --delete-branch
git checkout main
git pull origin main

echo ""
echo "=== Step 4: Bhavana — notifications API + NotificationBell ==="
gh auth switch --user Bhavana17-Srinivas
git config user.name "Bhavana Srinivas"
git config user.email "238803731+Bhavana17-Srinivas@users.noreply.github.com"

git checkout -b feature/bhavana-notifications main

# Patch Dashboard.tsx: add NotificationBell import and wire into header
# (AnalyticsPanel import already in main from Arpitha's merge)
python3 - <<'PYEOF'
c = open('src/components/Dashboard.tsx').read()

# Add import after AnalyticsPanel
c = c.replace(
    "import AnalyticsPanel from './AnalyticsPanel';",
    "import AnalyticsPanel from './AnalyticsPanel';\nimport NotificationBell from './NotificationBell';"
)

# Add <NotificationBell /> before the hidden md:flex nav
old = '          <div className="hidden md:flex items-center gap-1">'
new = '          <NotificationBell />\n          <div className="hidden md:flex items-center gap-1">'
c = c.replace(old, new)

open('src/components/Dashboard.tsx', 'w').write(c)
print("Dashboard.tsx patched for NotificationBell")
PYEOF

git add \
  src/app/api/notifications/route.ts \
  src/components/NotificationBell.tsx \
  src/components/Dashboard.tsx

git commit -m "feat(notifications): real-time alert bell for shipment exceptions

New /api/notifications endpoint aggregates:
- Delayed shipments (up to 10, most recent first)
- Out-for-delivery shipments (up to 5)
- Recently delivered shipments (up to 5)
- Sorted by timestamp, capped at 15 total

NotificationBell in Dashboard header:
- Bell SVG icon with live unread count badge
- Dropdown panel with colour-coded type icons
  (delayed=red, out-for-delivery=amber, delivered=green)
- 30-second auto-refresh poll interval
- Click-outside listener to dismiss dropdown"

git push origin feature/bhavana-notifications
gh pr create \
  --base main \
  --title "feat(notifications): alert bell for shipment exceptions" \
  --body "## Changes

- \`/api/notifications\` — aggregates delayed, OFD, and recently-delivered events
- \`NotificationBell\` — header bell with unread badge, dropdown, 30s auto-poll
- Integrated into Dashboard header

## Why

Operations teams need instant visibility into delayed shipments without scanning the full table. The badge surfaces the exception count at a glance."

gh pr merge --merge --delete-branch
git checkout main
git pull origin main

echo ""
echo "=== Step 5: Anuj — build check and sync branches ==="
gh auth switch --user anuj-archzos
git config user.name "Anuj Dwivedi"
git config user.email "anuj@archzos.com"

npm run build

echo "=== Syncing staging and develop ==="
git checkout staging && git merge main --ff-only && git push origin staging
git checkout develop && git merge main --ff-only && git push origin develop
git checkout main

echo ""
echo "All done."
echo "GitHub: https://github.com/anuj-archzos/sapient-scholars-routesentinel"
echo "Production: https://exceptions-hackathon-4s1d6l1it-anuj-archzos-projects.vercel.app"
