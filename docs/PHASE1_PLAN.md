# Phase 1 plan — AI website builder foundation

Marketplace functionality has been permanently removed. See `docs/MARKETPLACE_REMOVAL_REPORT.md`.

Product identity and long-term direction: `docs/PRODUCT_DIRECTION.md`.

## Phase 1 delivered architecture

1. **Conversational AI creation** — onboarding chat + live preview + approve/save
2. **Validated AI patches** — `websitePatchSchema` / `applyWebsitePatches` (no arbitrary code)
3. **Website document layer** — single projection of business + sections + services
4. **Section content schemas** — per-section Zod contracts
5. **Theme + layout families + hero variants** — controlled visual variation
6. **Industry configs** — cleaning + landscaping packs
7. **Locale profiles** — US / GB / CA / AU defaults
8. **Owner website editor** — themes, section toggles, AI assistant, revisions
9. **Branded public site + customer portal** — section-driven renderer
10. **Version history** — snapshots on AI apply / publish; restore API

## Next (still Phase 1 hardening / early Phase 2)

1. Progressive multi-turn onboarding stages with partial patches only
2. Richer manual field editors bound to section schemas
3. Custom domains + SEO metadata fields end-to-end
4. Business payments (non-Connect) for deposits
5. Additional industries as config packs (handyman, painting, …)
6. Media upload wired into gallery / hero image fields

## Explicit non-goals

- Reintroducing marketplace / gig / worker matching
- Letting AI emit executable tenant code
- Hardcoding the product around cleaning terminology
