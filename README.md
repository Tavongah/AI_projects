# DUTS Platform — White-Label SaaS (Phase 1)

Separate product cloned from the DUTS marketplace codebase (`Tavongah/Gig`). The original production marketplace is **not modified**.

This platform helps service-business owners (cleaning, landscaping) launch a branded website, accept booking requests, and own their client relationships — without marketplace features.

## Applications

| App | Purpose |
| --- | --- |
| `apps/web` | Business owner dashboard, AI onboarding, public websites, client portal |
| `apps/api` | Multi-tenant Express API with tenant isolation |
| `apps/admin` | Legacy platform admin (marketplace operations) |
| `apps/mobile` | Legacy marketplace mobile app (disabled in SaaS UX) |
| `packages/shared` | Shared Zod schemas, themes, validation |

## Phase 1 capabilities

- Business owner registration and business creation
- AI-guided onboarding with structured extraction (OpenAI or demo fallback)
- Section-based branded websites with 4 themes
- Subdomain tenant resolution (`slug.duts.com`)
- Client registration scoped to one business
- Booking requests with owner approval workflow
- CSV export for clients, services, bookings
- Marketplace routes disabled by default (`MARKETPLACE_ENABLED=false`)

## Documentation

- [Phase 1 Audit](./docs/PHASE1_AUDIT.md)
- [Phase 1 Plan](./docs/PHASE1_PLAN.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## Local development

```bash
npm install
docker compose up -d postgres redis
cp .env.example .env
cp apps/web/.env.example apps/web/.env

npm run db:migrate
npm run dev:api    # http://localhost:4000
npm run dev:web    # http://localhost:5174
```

### Test tenant website locally

After registering a business and publishing:

```
http://localhost:5174?tenant=your-business-slug
```

### Run SaaS integration tests

```bash
npm run test:saas --workspace @gigflow/api
```

## Architecture highlights

- **Tenant isolation**: All business data scoped by `businessId`; server-side authorization helpers
- **AI provider abstraction**: OpenAI implementation with Zod-validated structured output
- **Single deployment**: Public websites rendered dynamically from database content
- **Marketplace preserved**: Legacy gig/worker code kept behind feature flag for safe rollback

## User roles

| Role | Access |
| --- | --- |
| Platform Administrator | All businesses, subscriptions, abuse reports |
| Business Owner | Own business dashboard, website, bookings, clients |
| Business Staff | Architecture prepared; full management in future phase |
| Business Client | Single-business branded website and portal only |

## Original marketplace

The source marketplace remains at [Tavongah/Gig](https://github.com/Tavongah/Gig). Do not deploy this SaaS branch against production marketplace credentials.
