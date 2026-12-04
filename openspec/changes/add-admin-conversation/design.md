# Design

## Context

The admin queue is rendered by `src/app/admin/page.tsx` from synthetic records in `src/mocks/admin.ts`. `ActionQueue` is a client component and does not currently link rows to conversation details. The admin shell has no login page or server access check. The shared auth guard, Better Auth client, and 8-hour session configuration already exist. See `proposal.md` for motivation and the `admin-conversation` and `admin-access` specs for observable behavior.

Conversation content remains synthetic. The existing user record is read to enforce admin access and display the signed-in user's name; no conversation data is read from the database.

## Goals / Non-Goals

**Goals:**
- Add a read-only conversation detail route and link to it from eligible queue rows.
- Render the delivery bundle and full chronological history from typed mock data.
- Clear the signed-in admin's unread marker without changing conversation state.
- Keep closed conversation details and prior referrals read-only.
- Add the admin login, server-side gate, denied page, logout, and required password-change flow using existing auth infrastructure.

**Non-Goals:**
- Add reply, ownership, close, reopen, resolution, or review actions.
- Connect conversation data to an API or persist mock unread state in the database.
- Change shared authentication, UI, contract, domain, or database files.

## Decisions

1. **Separate public auth pages from panel routes with a route group.** Keep `src/app/admin/layout.tsx` as the CSS wrapper. Put the shell and protected pages under `src/app/admin/(panel)/`, which preserves `/admin` and `/admin/conversations/[conversationKey]` URLs while keeping `/admin/login`, `/admin/access-denied`, and `/admin/change-password` outside the panel shell.

2. **Check access in each protected server page before reading fixture data.** Add an owned `requireAdminPage(returnTo, allowPasswordChange)` helper that consumes `requireAdmin()`. A 401 redirects to login with a validated local return path; a 403 redirects to the exact denied page; a temporary-password account redirects to the password form. The queue and detail page call the helper before accessing their data. This retains the originally requested URL without relying on client-side hiding or a middleware path guess.

3. **Use the existing Better Auth client for browser sign-in/sign-out.** Consume `src/lib/auth-client.ts`; do not edit it. The login form sends username/password only, maps every failed or inactive-account attempt to the PRD's generic message, and returns to a validated local `next` path. A browser-session marker distinguishes a previously signed-in tab redirected after session expiry; explicit logout clears it.

4. **Keep the password change server-authorized.** A server action validates current/new/repeated password fields, calls the existing Better Auth `changePassword` API with the request headers, then clears `User.mustChangePassword` through the existing database client only after the password API succeeds. The action returns field-level PRD errors; it does not expose a separate endpoint that could clear the temporary-password flag without changing the password.

5. **Keep presentation data in the owned mock file.** Extend `src/mocks/admin.ts` with stable route keys and typed message history and delivery-bundle details. Reuse existing enum labels and `filterActionQueue`; no new domain rule is needed. Do not add customer-identifying information.

6. **Scope unread markers to the authenticated user.** A small client-side helper stores read markers in `localStorage` using the signed-in user ID and route key, and dispatches a same-tab event so a cached queue updates. The queue reads markers on mount and listens for cross-tab storage changes. This is only mock persistence; live data will use the existing per-user read model.

7. **Separate route data from interactive presentation and reuse shared UI.** The server page resolves the fixture and passes it to the client detail component. Use `PageHeader`, `StatusBadge`, `Card`, `Alert`, and `Button`; use `faDateTime` and existing enum labels. Render the history in timestamp order and provide a read-only prior-referral disclosure. An explicit history state prop keeps the error/retry presentation testable without pretending a network request exists.

## Risks / Trade-offs

- **The admin user role can be revoked while a page is open** → every page request calls the existing fresh server guard before returning content; any future admin page must use `requireAdminPage`.
- **Unread markers live in browser storage, not `message_read`** → scope them by authenticated user ID and fixture key, and replace this adapter when the API phase is implemented.
- **History retry has no network request in the mock phase** → keep the error presentation behind an explicit component state used by focused tests; the page defaults to the complete local history.
- **Password API success followed by failure to clear the temporary flag can leave the user on the change page** → surface the failure; the user can retry with the newly set current password, and no panel data is released while the flag remains set.
- **A malformed or blocked `localStorage` can prevent the read marker from being written** → let the failure remain visible rather than silently treating the conversation as read.

## Migration Plan

No database migration or deployment step is required. Rollback consists of removing the login/access routes and helper, then removing the detail route/component and mock additions and reverting the queue links/read-state helper. The shared auth configuration and user schema remain unchanged.

## Ownership

This change may edit `src/app/admin/`, `src/app/api/admin/`, `src/components/admin/`, `src/mocks/admin.ts`, and `openspec/changes/add-admin-conversation/`. It only consumes files in `src/contracts/`, `src/domain/admin/`, `src/components/shared/`, `src/components/ui/`, `src/lib/`, `src/server/auth/`, and `src/server/db/`; it does not edit them.

## Open Questions

None.
