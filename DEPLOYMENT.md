# DEPLOYMENT — The Schrute Logistics

## Branch Strategy

```
feature/* → develop → staging → main (production)
```

| Branch | Purpose | Vercel Environment |
|--------|---------|--------------------|
| `main` | Production — stable, deployed | Production |
| `staging` | Pre-production validation | Preview |
| `develop` | Active integration | Preview |
| `feature/*` | Individual contributor work | — |

**Rule:** Never merge directly into `main`. Promote `develop → staging → main` only after verification.

---

## Vercel Configuration

Project: `exceptions-hackathon` (linked to `anuj-archzos`)  
GitHub: `anuj-archzos/sapient-scholars-routesentinel`

Vercel auto-deploys:
- `main` → production URL
- `staging` / `develop` → preview URLs

---

## Database Architecture

| Environment | Database | How it's detected |
|-------------|----------|-------------------|
| Local dev | SQLite (`./data/routesentinel.db`) | `DATABASE_URL` is a file path |
| Staging / Production | Neon PostgreSQL | `DATABASE_URL` starts with `postgresql://` |

The `src/lib/db.ts` adapter auto-detects which to use. No code changes needed.

### Local SQLite Setup

```bash
cp .env.example .env.local
# Leave DATABASE_URL as ./data/routesentinel.db
npm run dev  # database + seed created automatically
```

### Neon PostgreSQL Setup (Vercel)

1. Go to [vercel.com](https://vercel.com) → your project → **Storage**
2. Click **Add** → **Neon Postgres**
3. Create or connect a Neon database
4. Vercel automatically sets `DATABASE_URL` as an environment variable
5. Redeploy — the app auto-runs schema creation and seeding on first request

For separate staging and production databases, create two Neon projects and assign the correct `DATABASE_URL` to each Vercel environment.

---

## Environment Variables

### .env.local (local development — never commit)

See `.env.example` for the full list of supported variables. At minimum for local dev:

```
DATABASE_URL=./data/routesentinel.db
NEXT_PUBLIC_APP_NAME=TheSchruteLogistics
NEXT_PUBLIC_TEAM_NUMBER=11
AUTH_SECRET=<generate with openssl rand -hex 32>
```

For the Dev-Ultra developer workspace, also set `DEV_ULTRA_PASSWORD` to any secret string.
If unset, the `/dev-ultra` page returns 403.

### Vercel (set via dashboard or CLI)

```
DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require
NEXT_PUBLIC_APP_NAME=TheSchruteLogistics
NEXT_PUBLIC_TEAM_NUMBER=11
AUTH_SECRET=<strong random secret — never reuse dev value>
DEV_ULTRA_PASSWORD=<secret string of your choice>
```

> **AUTH_SECRET** is required. Without it, session signing falls back to a hardcoded dev default.
> Always set a unique, random value in production.

### Demo Account Seeding

Six demo accounts are auto-seeded with pre-computed bcrypt hashes:
- **Local SQLite**: seeded on first `npm run dev` inside `initSqliteSchema`
- **Neon (Vercel)**: seeded on first request inside `initNeonSchema`

No manual steps required. The seeder is idempotent — it checks `COUNT(*) FROM users`
before inserting. See `LOCAL_DEMO_CREDENTIALS.txt` (gitignored) for account details.

---

## Deployment Commands

### Deploy to production
```bash
# From main branch, after verification:
vercel --prod
```

### Deploy preview (staging)
```bash
git checkout staging
vercel
```

### Link project (first time only)
```bash
vercel link
```

---

## Pre-deploy Checklist

Before promoting any branch:

- [ ] `npm run build` passes with zero errors
- [ ] `npm run lint` passes
- [ ] No `.env.local` or secrets staged
- [ ] Database connectivity verified
- [ ] Shipment creation works
- [ ] Shipment status update works

---

## Troubleshooting

**"Cannot find module 'better-sqlite3'"** on Vercel  
→ Expected. Vercel is serverless — SQLite is never loaded when `DATABASE_URL` is a Neon URL.

**Neon connection timeout**  
→ Check `DATABASE_URL` includes `?sslmode=require`. Neon requires SSL.

**Schema not created on first deploy**  
→ The adapter runs `initNeonSchema()` on first `getDb()` call. Trigger it by loading any page.

**Data not persisting locally after restart**  
→ The SQLite file is at `./data/routesentinel.db`. Ensure it's not in `.gitignore`'s deletion path.
