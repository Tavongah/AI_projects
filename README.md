# DUTS — AI Website & Business App Platform

Describe your business. AI creates the website, customer application, and tools needed to run it.

Cleaning and landscaping are the **launch industries** — not the product’s final identity.

## Product identity

This is an **AI platform that creates websites and web applications for service businesses**.

It is not ordinary cleaning-management software with a basic website attached.

## Phase 1 experience

1. Owner describes the business in chat
2. AI extracts structured information
3. AI recommends branding and website structure
4. System renders a professional site from validated schemas
5. Owner previews and requests changes in chat
6. Owner publishes
7. Customers use the business-branded website and booking portal

## Applications

| App | Path | Purpose |
|-----|------|---------|
| API | `apps/api` | Multi-tenant Express + Prisma backend |
| Web | `apps/web` | AI creation UX, owner dashboard, tenant sites + portals |
| Shared | `packages/shared` | Schemas, themes, industries, locales, AI patches |

## Architecture highlights

- **Controlled generation** — AI writes validated patches against section schemas; React renders approved components
- **Website document model** — Business branding + ordered sections + services projected as one document
- **Industry configuration** — Cleaning / landscaping configs drive defaults without hardcoding the whole product
- **Locale profiles** — Country → currency, timezone, address labels, booking CTA language
- **Theme + layout families** — Multiple visual systems for personalized output
- **Version history** — Snapshots on AI apply and publish; restore supported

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

Preview a tenant site: `http://localhost:5174?tenant=your-business-slug`

## Tests

```bash
npm run test:saas
npm run test:auth
```

## Docs

- [Product direction](./docs/PRODUCT_DIRECTION.md)
- [Phase 1 plan](./docs/PHASE1_PLAN.md)
- [Marketplace removal report](./docs/MARKETPLACE_REMOVAL_REPORT.md)
- [Deployment](./docs/DEPLOYMENT.md)

## Safety

- Remote: `github.com/Tavongah/AI_projects`
- Original marketplace: `github.com/Tavongah/Gig` (do not deploy this clone against that production stack)
