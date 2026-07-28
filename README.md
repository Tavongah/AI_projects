# DUTS Platform

White-label SaaS for independent service businesses (cleaning, landscaping, and more).

This repository is a **clone** of the former DUTS marketplace codebase with marketplace functionality **permanently removed**. The live marketplace remains in a separate repository (`Tavongah/Gig`) and is unaffected.

## Applications

| App | Path | Purpose |
|-----|------|---------|
| API | `apps/api` | Express + Prisma multi-tenant backend |
| Web | `apps/web` | Business-owner dashboard + tenant client sites |
| Shared | `packages/shared` | Zod schemas, themes, shared types |

### Intentionally excluded

- **Mobile app** — marketplace Expo client removed; Phase 1 is responsive web only
- **Admin marketplace console** — removed; platform admin uses API/web foundations
- **Marketing marketplace site** — removed

## Roles

- Platform Administrator
- Business Owner
- Business Staff
- Business Client

## Local development

```bash
cp .env.example .env
# Set JWT_SECRET and ADMIN_SEED_PASSWORD (min 12 chars)

npm install
docker compose up -d postgres redis
npm run db:migrate
npm run db:seed
npm run dev:api
npm run dev:web
```

Database: local PostgreSQL database `duts_saas` (not the live DUTS marketplace DB).

## Tests

```bash
npm run test:saas
npm run test:auth
```

## Safety

- Remote: `github.com/Tavongah/AI_projects`
- Original marketplace: `github.com/Tavongah/Gig` (do not deploy this clone against that production stack)
- Backup tag: `pre-marketplace-removal`
- Cleanup report: `docs/MARKETPLACE_REMOVAL_REPORT.md`
