# Tasks

## 1. Mock data and domain behavior

- [x] 1.1 Add bot-only conversation metadata and matching detail fixtures; verify every eligible record resolves to a detail and ineligible human-history records are excluded in tests.
- [x] 1.2 Implement pure filtering, Tehran-date matching, status-specific ordering, and random sampling; verify status/type/date filters, longest-wait ordering, and the ten-item cap with focused domain tests.

## 2. Admin review list

- [x] 2.1 Add the protected `/admin/bot-conversations` page and list component using existing admin UI patterns; verify the page calls the admin guard and renders the SCR-12 title, filters, table, and empty/error states in component tests.
- [x] 2.2 Implement filter controls, refresh, sample banner, and row links; verify selected filters affect the displayed rows, sampling uses the active results, and sample controls return to the expected view.

## 3. Conversation detail integration

- [x] 3.1 Extend the existing detail route and component for bot-only fixtures; verify bot-only details hide referral-only content, show message sources and versions, and return to the bot-conversation list while existing referral details remain unchanged.

## 4. Integration verification

- [x] 4.1 Run focused tests, `npm run lint`, and `npm run build`; verify the new route builds and the existing admin queue/detail behavior remains intact.

## Workflow follow-up

- Archive the verified OpenSpec change before creating the feature PR; create a PR targeting `build` and do not merge it.
