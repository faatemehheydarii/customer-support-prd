# Tasks

## 1. Contract and texts

- [x] 1.1 Add `src/contracts/chat.ts` (ChatView, message, card, action schemas) — `npm run build` passes
- [x] 1.2 Add `src/components/chat/texts.ts` with PRD-05a / EP01 / EP04 / EP08 UI texts — reviewed against PRD

## 2. Components

- [x] 2.1 Header, status bar (H6/H7), message bubbles C1–C4, system line — render in all states
- [x] 2.2 Action area: confirm (C5), clarify groups (C6, DEC-294), in-message handoff (C8), starters (C12) — only last message actionable
- [x] 2.3 Product card (DEC-339) and card list inside assistant message
- [x] 2.4 Composer: Enter rules (DEC-295), counter from 900, >1000 block with help text, disabled send in H5
- [x] 2.5 Typing indicator (C10), failed-send (C11) with resend reusing the client id

## 3. Page and mock

- [x] 3.1 `useConversation()` mock covering H1–H12 and H16–H18 from the mock catalog
- [x] 3.2 `/chat` page: loading state, load error with retry, mobile layout, desktop centered column

## 4. Verification

- [x] 4.1 `npm run lint`, `npm run build`, `npm test` pass
- [x] 4.2 In the browser at 390px and 1280px, RTL: walk H1→H2→H3, H4, H5→H6, H7, H8, H9, H10, H11, H12, H16, H17 — screenshots shared with the owner
