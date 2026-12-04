# Design

## Context

The `/admin` route currently renders only the shared `PageHeader`. The admin shell and shared UI components already exist and are owned by the shared-file owner; this change must use them without modifying them. Phase 1 uses synthetic data and existing `ConversationState` and `ReferralReason` enums. See `proposal.md` for scope and `specs/admin-queue/spec.md` for behavior.

## Goals / Non-Goals

**Goals:**
- Render the queue at `/admin` with responsive RTL filters, search, refresh, result rows, and empty/error/loading states.
- Keep filtering, ordering, and normalized search as pure functions over typed mock data so the same behavior can later be connected to an API.

**Non-Goals:**
- Implement conversation details, handoff actions, auth, API routes, persistence, SSE, contracts, or Prisma changes.
- Add packages or modify files outside Codex-owned folders.

## Decisions

- Keep the route as a server page that supplies typed synthetic queue entries from `src/mocks/admin.ts`; place the interactive controls and rendering in an admin-owned client component. This keeps phase-1 data local while allowing the route to switch data sources later.
- Put filtering and ordering in pure functions under `src/domain/admin/`; reuse `normalizeFa` and `faMinutesAgo` from `src/lib/format.ts` for search matching and customer wait labels. This makes queue behavior composable and directly testable without duplicating shared formatting logic.
- Reuse `PageHeader`, `EmptyState`, `StatusBadge`, `Table`, `Tabs`, `Input`, `Select`, and `Button` from `src/components/shared/` and `src/components/ui/`; do not recreate or edit shared primitives.
- Keep the shared `PanelShell` unchanged and scope the admin-only mobile layout adjustment to `src/app/admin/`, so the fixed desktop rail does not squeeze the queue on phone widths.
- Represent the queue row fields needed by US-03-01 and US-03-02 in mock data, including synthetic customer messages and handoff identifiers. Use existing enum types; do not introduce contract types or database models.
- Keep the queue row read-only in this change. Navigation to conversation details is deferred with US-03-03, avoiding links to an unimplemented route.
- Use a manually triggered refresh of the current route; no automatic polling or model dependency is introduced.

## Risks / Trade-offs

- [Mock records cannot fail to load like a remote source] → Keep explicit loading and error render states in the queue component, while the initial route uses the successful mock state.
- [Conversation details are not part of this change] → Do not expose a broken navigation target; add navigation when the separate conversation change is implemented.

## Migration Plan

No data migration or deployment step is required. Later API integration can replace the route's mock data source while preserving the domain filtering and queue UI.

## Open Questions

None.
