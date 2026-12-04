# Design

## Context

The admin shell already links to `/admin/bot-conversations`, but no page implements that route. The existing conversation detail route is protected by `requireAdminPage` and resolves details from `mockAdminQueue` and `mockAdminConversationDetails`. It currently assumes referral context, so bot-only conversations need a small presentation adjustment before that detail route can be reused.

The current admin list is mock-backed. Shared API and persistence files are outside this change's ownership; see proposal.md for the resulting data and review-persistence boundary.

## Goals / Non-Goals

**Goals:**
- Keep the page behind the existing admin guard and reuse the current panel shell, UI primitives, status badge, and conversation detail route.
- Keep filtering, ordering, date matching, and random sampling in a pure admin-domain module so edge cases can be tested independently of rendering.
- Make assistant-only fixtures navigable to details without presenting referral-specific fields as if a human handoff occurred.

**Non-Goals:**
- Add or change shared API contracts, server data access, Prisma schema, or database migrations.
- Persist review marks or add conversation handoff/close actions.

## Decisions

1. **Use a protected server page with a client list component.** The server page calls `requireAdminPage` and supplies mock fixtures. A client component owns filter selections, sample mode, and refresh interaction, following the existing `ActionQueue` pattern. A separate API route is not added because its contract and implementation are shared-owned.

2. **Combine existing queue and detail fixtures by route key.** The domain helper will include only S1/S2 and closed S5/S6 items with no human history, then derive latest-message time and assistant-response counts from their details. Mock detail metadata will explicitly identify response types and reviewed counts rather than inferring them from message text.

3. **Use pure filters and injectable randomness.** Filtering will cover status, selected response types, and date range using Tehran calendar dates. The sample helper will select without replacement, cap at ten, and accept a random source so tests can verify the cap and determinism. Filter changes exit sample mode to avoid showing a stale sample.

4. **Reuse the existing detail route.** Bot-only queue fixtures will receive matching detail fixtures. The detail component will suppress referral-only summary fields for those items and return to `/admin/bot-conversations`; referral-backed conversations retain their current presentation and return behavior.

## Risks / Trade-offs

- [Mock records do not represent live assistant conversations] → Keep the screen on the same mock-backed stage as the existing queue and identify real-data integration as a separate shared API change.
- [Review counts are illustrative until EV-26 persistence is connected] → Keep counts explicit in fixtures and do not present local-only marks as persisted behavior.
- [Date boundaries can differ between UTC and Tehran] → Compare Tehran calendar-date keys for preset and custom date filtering.

## Migration Plan

No schema or data migration is required. Deploy the route and UI with the existing admin application. Rollback by reverting the route, component, domain helper, and bot-only mock fixtures; no persisted data is affected.
