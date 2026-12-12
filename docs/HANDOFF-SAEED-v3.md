# Handoff for Saeed (Codex) — v3, 2026-12-12

> Paste this whole file into Codex. Read `AGENTS.md` first (it changed: `npm ci --include=dev`).

## Context

The product changed (v3, CH-70): **an AI shopping & support assistant for home appliances across several partner stores.**
Source: `prd/02 - Source Documents/SRC-07 - Product Definition v3 (Home Appliances).md`. Decisions: `prd/00 - Master Project Index.md` DEC-352..370.
Claude built the data model, sample data, the assistant, `/app` and the widget. **Your part: two public pages.**
Visual style will change tonight after Ava's feedback, so build structure and behaviour with the current tokens
(`design.md`, `src/app/globals.css`); no hard-coded colors.

## Your two tasks

Branch: `codex/v3-landing-demo-store` from the latest `origin/build`. One PR. Do not touch `src/server/**`, `prisma/**`,
`src/contracts/**`, `src/components/ui/**`, `src/components/shared/**`, `src/components/chat/**`, `public/widget.js`
(write «needs contract change: …» in the PR if you need something there).

### 1. Landing page — `src/app/page.tsx` (+ `src/components/landing/**`)

Spec: `prd/03 - PRD Sections/PRD-05d - Landing Page.md` (sections L0–L7). Replace the temporary page completely.

- L1 start box: a textarea + send. On submit go to `/app?q=<text>` (URL-encoded). Three example chips do the same.
  *(Claude makes `/app` read `q` and send it as the first message — not your job.)*
- L6 categories: `landingCategories()` from `@/server/shop/public` → `{ key, label }[]`; each chip → `/app?q=<label>`.
- L5 «درخواست همکاری»: a small form (نام، نام فروشگاه، شهر، تلفن یا ایمیل، پیام). Write a server action in
  `src/app/landing-actions.ts` that calls `createPartnerRequest(input)` from `@/server/shop/public`
  (returns `{ ok: true } | { ok: false, error }`; Zod validation is inside). Success text: «درخواست شما ثبت شد. همکاران ما به‌زودی تماس می‌گیرند.»
- L7 footer: links to `/store` and `/admin`, and «نسخه نمایشی؛ داده‌ها نمونه‌اند».
- No numbers about market, sales or savings (ND-40). No Torob/Basalam logos.
- Responsive (mobile and desktop), RTL, Persian digits.

### 2. Demo store site — `src/app/demo-store/**` (+ `src/components/demo-store/**`)

Spec: `prd/03 - PRD Sections/PRD-05e - Widget & Demo Store.md` §5e.1. Replace the temporary page completely.

- Data: `demoStore()` from `@/server/shop/public` → `{ name, city, widgetKey, products: [{ slug, name, brand, model, category, imageUrl, specs, warranty, price, availability, updatedAt }] }`.
- Header with the store name, product grid grouped by `category`, a simple product page `src/app/demo-store/[slug]/page.tsx` (name, image, specs table, price, warranty).
- On **every** demo-store page, load the widget exactly like this (keep it):
  ```tsx
  {store.widgetKey && <Script src="/widget.js" data-key={store.widgetKey} strategy="afterInteractive" />}
  ```
- Never show prices or products of other stores here (ND-44). Do not show stock counts (DEC-80).
- `export const dynamic = "force-dynamic";` on both pages (they read the database).

## Checks before the PR

`npm ci --include=dev`, then `npm run lint`, `npm run build`, `npm test`. Open `/` and `/demo-store` at phone and desktop width.
Local data: `SEED_DEMO=true` seeds v3 on boot (or ask Claude for the seed script).

## Do not merge

Claude merges, together with other PRs, because Liara allows only a few deploys a day.
