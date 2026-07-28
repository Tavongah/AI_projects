# Phase 1 Implementation Plan

## Milestones

### M1 — Foundation (this PR)
- Clone codebase into separate branch/repo
- Extend Prisma schema with multi-tenant models
- Add tenant authorization middleware
- Disable marketplace API routes by default
- Add shared Zod schemas for SaaS domain

### M2 — Business Owner Flow
- Platform registration (`POST /v1/platform/register`)
- Business creation with industry selection
- AI onboarding chat with structured extraction
- Owner dashboard API (overview, settings)

### M3 — Website Generator
- Subdomain tenant resolution middleware
- Four themes (Clean Modern, Premium, Minimal, Bold)
- Section-based website editor
- Publish/unpublish workflow
- Public website API + React renderer

### M4 — Services & Bookings
- CRUD services with pricing types
- Client registration scoped to business
- Branded client login
- Booking request flow with manual approval
- Booking status management

### M5 — Client Portal & Reviews
- Client dashboard (bookings, profile)
- Post-completion reviews
- Business-branded notifications (email foundation)

### M6 — Security, Export & Deploy
- Cross-tenant access tests
- CSV export (clients, services, bookings)
- Deployment documentation
- Mobile marketplace apps left disabled

## Key Files

| Area | Files |
| --- | --- |
| Schema | `apps/api/prisma/schema.prisma` |
| Tenant auth | `apps/api/src/middleware/tenant-auth.ts` |
| Business API | `apps/api/src/modules/business/*` |
| Website API | `apps/api/src/modules/website/*` |
| Booking API | `apps/api/src/modules/bookings/*` |
| AI | `apps/api/src/modules/ai/*` |
| Client auth | `apps/api/src/modules/client-auth/*` |
| Shared schemas | `packages/shared/src/saas/*` |
| Web app | `apps/web/*` |
| Tests | `apps/api/scripts/test-saas-*.ts` |

## Route Map

### Platform (business owners)
- `POST /v1/platform/register`
- `POST /v1/platform/login`
- `GET /v1/platform/me`
- `GET/POST /v1/businesses/:businessId/*`

### Public (tenant-scoped via hostname)
- `GET /v1/public/site`
- `GET /v1/public/services`
- `POST /v1/public/register`
- `POST /v1/public/login`
- `POST /v1/public/bookings`

### Disabled when `MARKETPLACE_ENABLED=false`
- `/v1/gigs/*`
- `/v1/workers/*`
- Marketplace mobile flows

## Rollback Strategy

1. Marketplace code preserved behind feature flag
2. Prisma migrations are additive (new tables, enum extensions)
3. Re-enable marketplace by setting `MARKETPLACE_ENABLED=true`
4. Database rollback via `prisma migrate resolve` if needed

## Testing Strategy

- `test-saas-registration.ts` — owner signup + business creation
- `test-saas-tenant-isolation.ts` — cross-business access rejection
- `test-saas-booking.ts` — client booking flow
- `test-saas-website.ts` — subdomain resolution
- Manual mobile responsiveness checklist in `docs/MOBILE_CHECKLIST.md`
