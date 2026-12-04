# Design

## Context

Phase 1 of the workshop flow: the screen is built before the assistant
pipeline exists. Owner: Claude (`docs/build-plan.md`). Visual reference:
`design/screens/` (Chat, mobile and desktop) and `design/prototype/`.

## Goals / Non-Goals

**Goals:** every state in PRD-05a §5a.4 and §5a.7b renders from a single
conversation view-model; the same view-model is later produced by the API.

**Non-Goals:** rules, model calls, persistence, SSE (next change
`add-assistant-pipeline`).

## Decisions

- **Contract first.** `src/contracts/chat.ts` defines `ChatView` (state H1..H12,
  messages with kind customer/assistant/support/system, optional actions,
  product cards, delivery status) with Zod. The page renders only from
  `ChatView`; it never decides rules. Alternative (deriving state in the
  client) rejected: violates "screens make no rule decisions".
- **One client hook** `useConversation()` in `src/components/chat/` exposes
  `view`, `send(text, clientId)`, `requestHuman()`, `confirm(yes|no)`,
  `retry()`. Phase 1 implementation: in-memory mock driven by keyword
  scenarios over `src/mocks/catalog.ts`, so every state can be shown. Phase 2
  swaps the implementation for fetch + SSE without touching components.
- **Client message id** generated with `crypto.randomUUID()`; resend reuses it
  (CR-03).
- **Desktop vs mobile Enter**: `matchMedia('(pointer: coarse)')`.
- Components: `ChatHeader`, `StatusBar`, `MessageList`, `MessageBubble`,
  `SystemLine`, `ActionArea` (confirm / clarify / handoff button / starters),
  `ProductCard`, `Composer`, `TypingIndicator`. shadcn Button, Badge.

## Risks / Trade-offs

- [Mock diverges from real behavior] → mock only switches states; texts come
  from PRD constants shared with the pipeline (`src/components/chat/texts.ts`).
