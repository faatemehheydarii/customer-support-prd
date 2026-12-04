# Tasks

## 1. Live queue and conversation data

- [x] 1.1 Load queue rows from the protected server function and use a real current timestamp in `src/app/admin/(panel)/page.tsx` and `src/components/admin/action-queue.tsx`.
- [x] 1.2 Load conversation details and its current queue row from server functions after access checks in `src/app/admin/(panel)/conversations/[conversationKey]/page.tsx`.
- [x] 1.3 Remove browser-local mock read-state behavior and test server-provided unread state.

## 2. Persisted conversation actions

- [x] 2.1 Add validated, admin-authorized server actions for takeover, reply, close, and hand-back in `src/app/admin/conversation-actions.ts`.
- [x] 2.2 Add state- and owner-aware controls, confirmation dialogs, validation, pending state, and explicit errors in `src/components/admin/conversation-actions.tsx`.
- [x] 2.3 Keep non-owner and closed views read-only in `src/components/admin/conversation-detail.tsx`.

## 3. Verification

- [x] 3.1 Add focused page, server-action, queue, and conversation-action tests.
- [x] 3.2 Run `npm run lint`, `npm run build`, and `npm test`.
- [ ] 3.3 Verify persisted take-over, reply, close, and hand-back at phone and desktop widths in RTL when an active human queue item is available. The bot-review list, detail, and return navigation were verified; the local live queue currently has no active item.
