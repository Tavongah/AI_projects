# DUTS SaaS Platform — Phase 1 Deployment

Separate deployment from production DUTS marketplace (`Tavongah/Gig`).

## Prerequisites

- Node.js >= 22.13
- Docker (PostgreSQL + Redis)
- Separate credentials for database, JWT, Stripe, storage, and email

## Local Setup

```bash
npm install
docker compose up -d postgres redis
cp .env.example .env
# Set JWT_SECRET, DATABASE_URL=duts_saas, MARKETPLACE_ENABLED=false

npm run db:migrate
npm run db:seed
npm run dev:api    # Terminal 1 — http://localhost:4000
npm run dev:web    # Terminal 2 — http://localhost:5174
```

## Environment Variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Separate DB, e.g. `postgresql://postgres:postgres@localhost:5432/duts_saas` |
| `JWT_SECRET` | Yes | Unique 32+ char secret |
| `REDIS_URL` | Yes | `redis://localhost:6379` |
| `MARKETPLACE_ENABLED` | No | Default `false` for SaaS |
| `PLATFORM_DOMAIN` | No | Default `duts.com` |
| `OPENAI_API_KEY` | No | Enables live AI onboarding |
| `STRIPE_*` | No | Separate Stripe test account |
| `SPACES_*` / `S3_*` | No | Separate storage bucket |
| `CORS_ORIGINS` | Yes | Include platform + tenant origins |

## Subdomain Configuration

Production requires wildcard DNS:

```
*.duts.com  →  load balancer / app server
app.duts.com → platform (business owner dashboard)
```

Local development uses:

- Platform: `http://localhost:5174`
- Tenant: `http://localhost:5174?tenant=brighthome` or header `X-Tenant-Slug: brighthome`

## Database Migration

```bash
npm run db:migrate
```

Rollback: restore previous migration snapshot or `prisma migrate resolve`.

## Stripe

1. Create separate Stripe account/project
2. Configure webhooks to SaaS API only
3. Platform subscriptions and client service payments use separate metadata (`businessId`)

## Rollback

1. Revert deployment to previous image
2. Run `prisma migrate deploy` on previous migration if schema changed
3. Marketplace code remains available via `MARKETPLACE_ENABLED=true`
