# Tasks

## 1. Mock conversation fixtures

- [x] 1.1 Extend `src/mocks/admin.ts` with stable route keys and typed delivery-bundle/history fixtures; add `src/mocks/admin.test.ts` to verify every visible queue item resolves to one detail fixture.

## 2. Admin access

- [x] 2.1 Add `src/app/admin/login/page.tsx` and `src/components/admin/admin-login-form.tsx` using the existing auth client; verify exact PRD text, generic failure handling, and safe return paths in a focused test.
- [x] 2.2 Add the server-side admin access helper and route-group shell in `src/app/admin/`; move the queue page under `(panel)`, protect queue/detail/password pages before returning data, and verify 401, 403, and forced-password redirects in a focused test.
- [x] 2.3 Add the denied page, admin logout control, password-change form and server action in `src/app/admin/` and `src/components/admin/`; verify logout state, field validation, Better Auth failure handling, and temporary-flag clearing with focused tests.

## 3. Queue navigation and unread state

- [x] 3.1 Add a browser read-state helper scoped by authenticated user ID in `src/components/admin/` and test that reading for one admin does not clear another admin's marker.
- [x] 3.2 Link eligible rows in `src/components/admin/action-queue.tsx` to the detail route, reflect read markers in the unread indicator, and extend `src/components/admin/action-queue.test.ts` to verify the route link and unread presentation.

## 4. Read-only conversation detail

- [x] 4.1 Add `src/app/admin/(panel)/conversations/[conversationKey]/page.tsx` to resolve the fixture and render not-found for unknown keys; verify valid and unknown routes in a focused route test.
- [x] 4.2 Add `src/components/admin/conversation-detail.tsx` with the responsive read-only bundle, chronological history, source/version labels, prior-referral disclosure, closed outcome details, and error/retry state; verify exact PRD text and absence of state-changing actions in `src/components/admin/conversation-detail.test.tsx`.
- [ ] 4.3 Verify that opening an S3 conversation preserves its state, clears only the signed-in admin's unread marker, and that a closed conversation stays read-only at phone and desktop widths in RTL (browser check pending an authorized local admin account).

## 5. Integration verification

- [ ] 5.1 Run `npm run lint`, `npm run build`, and `npm test`; lint and tests pass, but default Turbopack build fails resolving `@tailwindcss/postcss` from the current base. `npm run build -- --webpack` passes; shared build configuration was left untouched.
- [ ] 5.2 Exercise the spec scenarios in the browser at 390px and 1440px widths in RTL, including unauthenticated redirect, admin login, forced password change, summary missing, history error/retry, prior referral, and closed read-only details (full signed-in flow pending an authorized local admin account).

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied, then verify the archived result.
