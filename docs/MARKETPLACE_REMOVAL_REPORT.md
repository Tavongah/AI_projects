# Marketplace Removal Report

**Date:** 2026-07-28  
**Repository:** `github.com/Tavongah/AI_projects`  
**Branch:** `cursor/marketplace-removal-555f`  
**Backup branch:** `backup/pre-marketplace-removal`  
**Backup tag:** `pre-marketplace-removal`  
**Original live marketplace:** `github.com/Tavongah/Gig` — **not modified**

---

## Safety confirmation

| Check | Result |
|-------|--------|
| Git remote | `github.com/Tavongah/AI_projects` (clone / SaaS target) |
| Active work branch | `cursor/marketplace-removal-555f` |
| Original DUTS repo | `Tavongah/Gig` — read-only inspection only; no pushes/commits |
| Database | Local `duts_saas` (`postgresql://postgres:***@localhost:5432/duts_saas`) |
| Environment | Workspace `.env` / `.env.example` use local placeholders only |
| Stripe / email / storage | Empty placeholders in examples; no production secrets in repo |
| Deployment configs | Renamed away from gigflow marketplace Render services |

**Live DUTS marketplace production was not changed.**

---

## Deleted features

- Worker discovery, matching, nearby search, availability, Go Online/Offline
- Gig feeds, broadcasts, offers, accept/reject, rematching
- Start Travel, travel tracking, worker arrival
- Worker payouts, commissions, earnings, Stripe Connect worker flows
- Worker verification / ID / profile approval workflows
- Marketplace cancellations, disputes, lead distribution
- Marketplace push/realtime/cron jobs and analytics admin console

## Deleted roles

- `CLIENT` (marketplace customer)
- `WORKER`
- `ADMIN` (legacy marketplace admin enum value)

**Retained / used now:** `PLATFORM_ADMIN`, `BUSINESS_OWNER`, `BUSINESS_STAFF`, `BUSINESS_CLIENT`

## Deleted apps / routes

| Removed | Notes |
|---------|-------|
| `apps/mobile/` | Full Expo marketplace client — **excluded from Phase 1** (web-first) |
| `apps/admin/` | Marketplace command center |
| `apps/marketing/` | Become-a-worker / city SEO marketplace site |
| `/v1/gigs/*` | Deleted (404) |
| `/v1/workers/*` | Deleted (404) |
| `/v1/onboarding` | Marketplace role onboarding deleted |
| `/v1/payments` | Marketplace gig Stripe Connect module deleted |
| `/v1/location` | Marketplace geocode/matching deleted |
| `/v1/admin` | Marketplace admin API deleted |
| Gig review routes | Deleted |

## Deleted API modules / components

- `modules/gigs`, `workers`, `admin`, `reviews`, `payments`, `realtime`, `location`, `onboarding`
- `lib/socket.ts`, marketplace cron timers in `server.ts`
- Shared: `gig-*`, `location`, `pricing-*`, `financial-views`, `flow-events`, `payment`, `customer-journey`

## Deleted database models

`WorkerProfile`, `ServiceCategory`, `Gig`, `GigInterest`, `GigAssignment`, marketplace `Payment`, `Transaction`, `WorkerEarningsTransaction`, gig `Review`, `AvailabilityWindow`, `ChatThread`, `ChatMessage`, `CommissionSetting`, `PlatformSetting`

Marketplace enums removed (e.g. `GigStatus`, `PricingType`, `PaymentLifecycle`, `AvailabilityStatus`, worker earnings enums, `LaunchPhase`).

## Migration details

- Historical marketplace migrations **squashed** into a single clean migration:
  - `apps/api/prisma/migrations/20260728180000_saas_foundation`
- Target DB: **local `duts_saas` only**
- Applied successfully with `prisma migrate deploy`
- Seed creates only `PLATFORM_ADMIN` (`info@duts.tech`)

## Deleted dependencies / env vars

**Removed packages (API):** `socket.io`, `@socket.io/redis-adapter`  
**Removed scripts:** mobile EAS hooks, admin/marketing/mobile workspace scripts, matching/payment-auth tests

**Removed env vars:** `MARKETPLACE_ENABLED`, `STRIPE_CONNECT_CLIENT_ID`, `MOBILE_PUBLIC_URL`, `MOBILE_PUBLIC_API_URL`, `EXPO_PUBLIC_*`, `GOOGLE_MAPS_API_KEY` (until SaaS address UX needs it)

**Added/kept:** `WEB_PUBLIC_URL`, `PLATFORM_DOMAIN`, OpenAI, Stripe (non-Connect), Firebase, Spaces/S3, email/SMS

## Preserved shared modules

- Auth foundations (login, password reset, email/phone verify) — **refactored** for SaaS roles
- Tenant resolver / tenant auth
- Platform, public, bookings, services, website, client-auth, AI modules
- `apps/web` owner dashboard + tenant client portal
- `packages/shared/src/saas/*`, brand, tax helpers (wording cleaned)
- Redis rate limiting, Prisma, Express, Stripe helpers (generic)

## Mobile decision

**Exclude marketplace mobile app from Phase 1.** Responsive web is the product surface. Reusable mobile infrastructure was not preserved; a future staff/client app should be greenfield.

## Test results

| Suite | Result |
|-------|--------|
| `npm run typecheck --workspace @gigflow/api` | Pass |
| `npm run typecheck --workspace @gigflow/web` | Pass |
| `npm run build --workspace @gigflow/api` | Pass |
| `npm run build --workspace @gigflow/web` | Pass |
| `prisma migrate deploy` | Pass (clean foundation migration) |
| `prisma db seed` | Pass |
| `npm run test:saas` | Pass (tenant isolation, booking, subdomain, marketplace 404s) |
| `npm run test:auth` | Pass (owner register/login/verify) |

## Performance measurements

| Metric | Before (clone+flag) | After (removed) |
|--------|---------------------|-----------------|
| App workspaces | admin, api, marketing, mobile, web | api, web |
| TS/TSX/JS/Astro source files | 265 | 62 |
| Prisma models | 35 | 21 |
| Marketplace keyword hits (apps/packages) | 1803 | 6 |
| Web client bundle | n/a | `index-*.js` 294.81 kB (89.86 kB gzip) |
| Web build time | n/a | ~318 ms Vite build |
| Active marketplace API mounts | gigs/workers/payments/admin/onboarding/location | **0** (HTTP 404) |
| Socket.IO / marketplace crons | present | **removed** |

## Remaining technical debt

- Package scope name remains `@gigflow/*` (cosmetic rename later)
- Legacy `CIFAR-10` notebook / root `api/reply.js` still in repo history from pre-clone AI_projects content
- DigitalOcean deploy docs still need a pass to remove Expo/mobile operational instructions
- Booking Stripe checkout for businesses is foundation-only (marketplace payment module deleted; SaaS payments to be built deliberately in Phase 1+)
- No automated production bundle analyzer beyond Vite output sizes above

## Completion criteria checklist

1. No marketplace page visible — **yes** (apps deleted; web is SaaS-only)  
2. No marketplace API route active — **yes**  
3. No worker/gig role — **yes**  
4. No matching logic — **yes**  
5. No worker-location tracking — **yes**  
6. No worker-payout logic — **yes**  
7. No marketplace commission logic — **yes**  
8. No marketplace notification — **yes**  
9. No marketplace cron — **yes**  
10. No marketplace navigation — **yes**  
11. User-facing marketplace terminology removed from product apps — **yes** (docs rewritten)  
12. Obsolete marketplace tables not required — **yes** (clean schema)  
13. Application builds — **yes**  
14. Test suite passes — **yes**  
15. Authentication works — **yes**  
16. Tenant-isolation foundations work — **yes**  
17. Dev DB separate from live DUTS — **yes** (`duts_saas`)  
18. Live DUTS unaffected — **yes**  
19. Removed deps/env documented — **yes** (this report)  
20. Ready for Phase 1 white-label implementation continuation — **yes**
