# Phase 1 Audit — DUTS White-Label SaaS Platform

This audit documents the cloned DUTS marketplace codebase (`Tavongah/Gig`) and maps reuse, refactoring, and removal for the white-label SaaS product.

## Current Architecture

| Layer | Technology | Location |
| --- | --- | --- |
| Mobile app | Expo React Native | `apps/mobile` |
| Admin dashboard | React + Vite | `apps/admin` |
| API | Express 5, Prisma, PostgreSQL, Redis, Socket.IO | `apps/api` |
| Shared types | TypeScript + Zod | `packages/shared` |

The marketplace is a real-time gig platform: clients post gigs, nearby workers receive offers, accept work, and get paid after platform commission.

## Current Roles

| Role | Purpose | Phase 1 action |
| --- | --- | --- |
| `CLIENT` | Marketplace customer | Disable UX; retain for legacy data |
| `WORKER` | Marketplace service provider | Disable UX; retain for legacy data |
| `ADMIN` | Platform operator | Map to `PLATFORM_ADMIN` |

New roles added: `PLATFORM_ADMIN`, `BUSINESS_OWNER`, `BUSINESS_STAFF`, `BUSINESS_CLIENT`.

## Database Models

### Reusable unchanged (with tenant scoping added where needed)

- `User` — auth, profile, address fields
- `PasswordResetToken`, `EmailVerificationToken`
- `Notification`, `DevicePushToken`
- `AuditLog` — extended with `businessId`
- `Review` — refactored to business-scoped bookings
- `Payment`, `Transaction` — refactored for tenant-aware service payments

### Requires refactoring

| Model | Change |
| --- | --- |
| `User` | Add relations to `BusinessMembership`, `BusinessClient` |
| `ServiceCategory` | Marketplace-global categories → per-business `Service` model |
| `Gig` | Parallel `Booking` model for SaaS; gig routes disabled |
| `Review` | Link to `Booking` + `businessId` instead of gig worker/client |
| `Payment` | Add `businessId`; separate platform subscription payments |
| `Notification` | Add `businessId`; business-branded templates |
| `AuditLog` | Add optional `businessId` |

### Marketplace-only (disabled, not deleted)

- `WorkerProfile`, `GigInterest`, `GigAssignment`
- `WorkerEarningsTransaction`, `CommissionSetting`
- `AvailabilityWindow` (worker online/offline)
- `ChatThread`, `ChatMessage` (gig-scoped realtime)
- Realtime matching via Socket.IO rooms

### New models (Phase 1)

- `Business`, `BusinessMembership`, `BusinessClient`
- `Service`, `Booking`, `BookingStatusHistory`
- `Website`, `WebsiteSection`, `BusinessPolicy`, `ServiceArea`
- `Media`, `Subscription`
- `AIConversation`, `AIMessage`

## Features to Reuse

| Feature | Status |
| --- | --- |
| JWT auth + password hashing | Reuse unchanged |
| Email verification / password reset | Reuse; add business branding |
| Zod validation middleware | Reuse unchanged |
| Rate limiting (Redis) | Reuse unchanged |
| Helmet, CORS, health checks | Reuse unchanged |
| S3/Spaces file uploads | Extend with tenant paths |
| Stripe payment intents | Reuse pattern; tenant-scope records |
| Geocoding / address handling | Reuse for booking addresses |
| Admin overview patterns | Extend for platform admin |
| Review validation | Adapt for booking completion |

## Marketplace Features to Disable

Controlled by `MARKETPLACE_ENABLED=false` (default in SaaS deployment):

- Worker discovery, matching, nearby search
- Go Online / Go Offline availability
- Gig offers, accept/reject, start travel
- Worker earnings and payouts
- Marketplace commission settings
- Client "Request Help" / multi-worker selection
- Mobile worker tabs and gig posting flows

## Security Risks from Cloning

| Risk | Mitigation |
| --- | --- |
| Shared JWT secrets with production | Separate `JWT_SECRET`, rotate all secrets |
| Same database as production | Separate `DATABASE_URL` and database name |
| Stripe webhook cross-talk | Separate Stripe account + webhook secret |
| Firebase project overlap | Separate Firebase project or disable social auth initially |
| S3 bucket data leakage | Separate bucket with tenant-prefixed paths |
| CORS allowing marketplace origins | Restrict to SaaS web app origins |
| IDOR on gig/booking IDs | Server-side `businessId` checks on every query |
| AI prompt injection | Structured output only; Zod validation; no code execution |

## Environment Variables

| Variable | SaaS change |
| --- | --- |
| `DATABASE_URL` | New database (e.g. `duts_saas`) |
| `JWT_SECRET` | New unique secret |
| `STRIPE_*` | Separate test/live credentials |
| `S3_BUCKET` / `SPACES_*` | Separate bucket |
| `FIREBASE_*` | Separate project or omit for Phase 1 |
| `CORS_ORIGINS` | Platform + wildcard tenant subdomains |
| `PLATFORM_DOMAIN` | e.g. `duts.com` |
| `MARKETPLACE_ENABLED` | `false` |
| `OPENAI_API_KEY` | New key for AI onboarding |
| `RESEND_API_KEY` / `SENDGRID_*` | Separate sender domain |

## External Integrations — Separate Credentials Required

- PostgreSQL database
- Redis instance
- Stripe (platform subscriptions + Connect for client payments)
- Object storage (R2/S3/Spaces)
- Email provider (Resend/SendGrid)
- OpenAI (AI onboarding and assistant)
- Google Maps (geocoding — optional)
- Firebase (optional for Phase 1 social auth)

## Terminology Mapping

| Marketplace | SaaS |
| --- | --- |
| Worker | Team Member (future) / Business |
| Gig | Booking |
| Customer/Client (marketplace) | Client (business-scoped) |
| Matching | — (removed) |
| Offer | — (removed) |
| Request Help | Book a Service |
