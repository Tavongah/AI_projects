# Phase 1 plan (post marketplace removal)

Marketplace functionality has been **permanently removed** from this repository.

See `docs/MARKETPLACE_REMOVAL_REPORT.md` for the cleanup record.

## Current foundation

- Multi-tenant `Business` / membership / client models
- Platform auth (owners, staff, platform admin)
- Tenant client auth scoped to a business
- Services, bookings, website sections, AI onboarding hooks
- `apps/web` owner dashboard + public/tenant client surfaces

## Next (do not reintroduce marketplace)

1. Harden booking lifecycle and business payments (non-Connect)
2. Expand website builder / themes
3. AI website generation flows
4. Optional greenfield mobile apps later (not the deleted marketplace app)

There is **no** `MARKETPLACE_ENABLED` flag and no supported path to restore gigs/workers in this clone.
