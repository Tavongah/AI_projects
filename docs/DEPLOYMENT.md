# Deployment (SaaS)

Database for this project must be a **dedicated** `duts_saas` (or equivalent) database.

Never point this clone at the live DUTS marketplace database or Redis from `Tavongah/Gig`.

## Required environment

See `.env.example` for the full schema. Critical keys:

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | Yes | Separate SaaS Postgres DB |
| `REDIS_URL` | Yes | Rate limiting |
| `JWT_SECRET` | Yes | Min 24 characters |
| `WEB_PUBLIC_URL` | Yes | Owner/web app URL for email links |
| `PLATFORM_DOMAIN` | Yes | Tenant subdomain base |
| `ADMIN_SEED_PASSWORD` | Seed | Platform admin bootstrap |
| `OPENAI_API_KEY` | AI features | Optional until AI onboarding used |
| `STRIPE_*` | Payments | Business booking payments (no Connect) |

## Local

```bash
cp .env.example .env
npm install
docker compose up -d postgres redis   # or local Postgres/Redis
npm run db:migrate
npm run db:seed
npm run dev:api
npm run dev:web
```

## Render / DigitalOcean

- Render blueprint: `render.yaml` (`duts-api`, `duts-web`, `duts-saas-db`)
- Do **not** reuse gigflow marketplace service names or production credentials
