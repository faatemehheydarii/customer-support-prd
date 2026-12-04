# Design

## Context

The admin queue and conversation page currently import fixtures from `src/mocks/admin.ts`. `src/server/admin/conversations.ts` already exposes `listQueue`, `conversationDetail`, `takeOver`, `reply`, `handBack`, and `closeConversation`. Every caller must run `requireAdmin()` first. Ownership rules prohibit changing `src/server/`, contracts, shared UI, Prisma, or package manifests.

## Decisions

1. Load queue and conversation data in their protected server pages. The detail loader marks the conversation read for the authenticated admin; load the queue afterward so its unread state reflects that write.
2. Keep the existing typed presentation shape from `src/mocks/admin.ts`. The live queue and its detail links use persisted data; the separate SCR-12 bot-review list remains fixture-backed, so its detail link uses fixtures only when the exact `/admin/bot-conversations` return path is requested.
3. Add server actions in `src/app/admin/conversation-actions.ts`. Each action checks the admin session, validates input, calls the existing server function, revalidates the queue and detail route, and returns an explicit Persian error on failure.
4. Add a client `ConversationActions` component. Render takeover only for S3, reply/close/hand-back only for the current S4 owner, and a read-only owner notice for other admins. Closed conversations remain read-only.
5. Read the store-wide assistant pause flag before hand-back and repeat the check in the server action. Do not edit the existing shared service.
6. Preserve current behavior outside the SCR-10/SCR-11 flow. Direct takeover from S1/S2 and S2 close remain outside this change because they need the SCR-12 flow and additional shared service behavior.

## Risks / Contract gaps

- The existing server detail shape does not currently populate every delivery-bundle field or prior-referral data; the UI must not substitute fixtures for missing persisted values.
- The shared `handBack` function does not atomically check the global assistant-pause flag. The app action performs a fresh server-side check, but Claude should move the guard into the shared function.
- The shared close function does not accept a structured reopen label or separate unconfirmed-close reason. Reopened-conversation close metadata needs a follow-up shared contract change.

## Ownership

May edit `src/app/admin/`, `src/components/admin/`, `src/domain/admin/`, `src/mocks/admin.ts` and this OpenSpec change. Consume but do not modify `src/server/`, `src/contracts/`, `src/components/ui/`, `src/components/shared/`, `src/lib/`, or `package.json`.
