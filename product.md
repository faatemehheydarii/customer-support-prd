# product.md

Approved product context for assistants. It is not approval to build
everything below; each capability is built through its own OpenSpec change,
following the PRD in `prd/` (source of truth) and `docs/build-plan.md`.

## Product

- **Name:** working name «دستیار هوشمند پشتیبانی مشتری» (Q-08 open)
- **One sentence:** a chat assistant for small Persian online shops that
  answers customers only from the store's approved data, is honest about
  uncertain stock, hands requests to a human queue so none is lost, and helps
  customers find and compare products.
- **Language and direction:** Persian, right-to-left.
- **Version being built:** v2 (support + shopping assistance), branch `build`.

## People Who Use It

- **Customer** (mobile browser, no login): asks about products, size, stock,
  shipping, orders, returns; gets product suggestions and alternatives.
- **Support admin** (desktop panel `/admin`): sees the action queue, takes a
  conversation, replies, asks the customer to confirm, closes.
- **Store manager and staff** (desktop panel `/store`): keep stock, products,
  attributes, images, knowledge and settings correct; manager also manages
  staff, permissions and sees the report.
- **Audience of the demo**: opens the demo storefront `/` and the chat.

## Problem and Goal

- **Problem:** small shops answer the same questions by hand; chatbots invent
  answers, especially about stock; requests get lost.
- **Goal:** reliable answers from approved data, safe handling of stale or
  conflicting stock, a clear human queue, and help choosing products.

## Capabilities (PRD-04: 8 epics, 40 stories)

1. EP-01 Conversation and knowledge (US-01-01..06)
2. EP-02 Stock validity (US-02-01..03)
3. EP-03 Queue and lifecycle (US-03-01..06)
4. EP-04 Handoff and errors (US-04-01..06)
5. EP-05 Reference data management (US-05-01..04)
6. EP-06 Measurement and audit (US-06-01..03)
7. EP-07 Human control (US-07-01..06)
8. EP-08 Shopping assistance (US-08-01..06)

## Information the Product Keeps

PRD-04-DD DS-01..DS-12; tables in `docs/data-model.md`.

## Out of Scope

Real store data, connections to store systems or other channels, payments,
orders, reservations, refunds, email, password recovery by email, image
search, proactive messages, a production environment.

## Tone and Wording

Polite, plain Persian; the assistant is «دستیار». Store tone can be «رسمی»
or «صمیمی» (DEC-329). Wording from PRD-05.

## Open Questions

Q-07 (names), Q-08 (product name), Q-47, Q-48, Q-49, D-03 (budget).

## Delivery Status (verified facts only)

| Capability | Status | Change name |
| --- | --- | --- |
| Base: Next.js, design system, contracts, schema, seed, staff login | built | (setup), add-staff-login |
| Demo storefront + chat page | built; chat on real data | add-chat-page |
| Assistant pipeline (EP-01, EP-02, EP-04) | built (fake or Liara model), polling 2 s | add-assistant-pipeline |
| Shopping assistance (EP-08) | recommend, alternatives, purchase rescue, image upload (API + component) built | add-assistant-pipeline, add-purchase-rescue |
| Admin panel (EP-03, EP-07, US-06-02) | queue, detail, actions, bot conversations, pause control on real data | add-admin-queue, add-admin-conversation, connect-admin-real-data, add-admin-bot-review |
| Store panel (EP-05, settings, users, report) | server functions built; SCR-20/21 pages built; SCR-22..28 pages not built (Codex) | (store data), store-inventory |
| Deploy on Liara | live: customersupport.liara.run | (setup) |
| Package (bundle) in chat, landing v3 story, queue take button | built (Dec 14, Ava) | claude/landing-v3 |
