# AGENTS.md — AI Customer Support Assistant (Next.js build)

## Purpose

A Persian, right-to-left web product for online shops: a customer chat
assistant that answers only from the store's approved data, says plainly when
it is not sure, hands requests to a human queue, and helps customers find and
compare products. Two staff panels (support admin, store) and a demo
storefront. Built by two AI coding agents (Claude and Codex) for a
non-technical product owner (Ava), with synthetic data only.

The product rules come from the PRD in `prd/`. Do not invent features,
behavior, or wording that the PRD or an approved OpenSpec change does not
describe. If the PRD is silent or contradicts itself, stop and ask.

## Read Before Editing

1. This file, completely.
2. `docs/build-plan.md` — who owns which folders and stories, Git rules.
3. `product.md` — product context.
4. `design.md` — for every visual change.
5. `docs/architecture.md`, `docs/data-model.md`, `docs/tech-stack.md`.
6. The PRD sections for your story: `prd/03 - PRD Sections/` (PRD-04-EP0x for
   behavior and acceptance criteria, PRD-05a/05b/05c for screens and UI text,
   PRD-04-00 for rules and don'ts, PRD-04-DD for data). Decisions: `prd/00 -
   Master Project Index.md` §6.
7. `design/screens/` and `design/prototype/` — visual reference only. Where the
   prototype and the PRD differ, the PRD wins.
8. `openspec/config.yaml`, `openspec/specs/`, and the active change in
   `openspec/changes/`.

`CLAUDE.md` only points here. Do not duplicate rules in it.

## Ownership and Git (mandatory)

- Integration branch: `build`. Never commit to it directly.
- One branch per change: `claude/<change-name>` or `codex/<change-name>`,
  created from the latest `origin/build`.
- Open a PR to `build`. Claude merges. Before every PR: `npm run lint`,
  `npm run build`, `npm test` pass.
- Edit only the folders your agent owns (`docs/build-plan.md` §2). Shared
  files — `prisma/`, `src/contracts/`, `src/server/`, `src/components/ui/`,
  `src/components/shared/`, `src/lib/`, `package.json` — are changed only by
  Claude. If Codex needs a change there, it writes «needs contract change:
  …» in the PR description and builds against the current contract.
- Only Claude creates database migrations.
- Never force-push, rewrite history, or delete another agent's branch.

## Product Rules That Code Must Never Break

From PRD-02 §2.2 (SP-01..SP-10) and PRD-04-00:

- Answers come only from approved store data. No answer from model memory.
  If there is no valid answer, say so and hand off (DEC-260).
- Stock is decided per variant by deterministic rules with a freshness
  threshold in minutes (DEC-310). Stale, missing, conflicting → «نامشخص»,
  never a guess. Never show a stock count (DEC-80).
- The assistant informs; it never reserves, orders, pays, refunds, promises a
  delivery date, or grants exceptions. Its only write action is creating a
  referral (DEC-322).
- The human path («گفت‌وگو با پشتیبان», referral) never calls the model.
- A success message appears only after the database commit.
- One owner at a time; after a human takes over, the assistant publishes
  nothing.
- Model output is checked against the rules result before publishing; any
  mismatch → template answer (DEC-52).
- Only `buildModelInput()` builds model input. No browser token, user id, or
  other conversation's data goes to the model.
- Permissions are checked on the server for every request, not only by
  hiding UI.
- Events, logs, and CSV never contain message text, passwords, or tokens.
- Synthetic data only.

## Write Less Code

- Build exactly the current story or change. No speculative features,
  options, or «future-proof» abstractions.
- Reuse what exists: shadcn/ui components, `src/components/shared`, existing
  domain functions. Search before creating.
- No new npm package without the owner's approval (list it in the PR
  description with a one-line reason). Prefer the platform and packages
  already in `package.json`.
- Prefer one clear function over a class hierarchy; files roughly 200 lines
  or fewer.
- Less code never means dropping input validation, permission checks, or the
  rules above.
- Delete dead code and mock data as soon as the real version replaces it.

## Talking With the Owner

The owner is a non-technical product designer. Every OpenSpec command and
report is in plain, short Persian.

- Keep file names, commands, and code in English; explain an unavoidable
  technical term in one short phrase.
- Ask only product questions, at most three at a time, each with short
  options and one marked «پیشنهادی». Decide technical details yourself from
  the docs; mention them briefly.
- Never ask for passwords, tokens, or secrets.
- End each report with: what was done, what to open or try, and the next
  step.

## Spec-Driven Development (OpenSpec)

- Use the cycle for: a feature or page with behavior, a change in how
  something works, new or changed stored data, access rules.
- Direct request is enough for: setup, the design system, a page that only
  shows existing data, text/color/spacing tweaks, a bug whose correct
  behavior is known.
- One change per small group of stories (e.g. `add-admin-queue`), named in
  kebab-case; the same name is used for the Git branch.
- Cycle: propose → owner reads `proposal.md` → apply (fresh conversation) →
  owner tries it → `openspec validate --strict <change>` → verify → archive.
- Proposal and spec prose are plain Persian; OpenSpec headings, SHALL/MUST,
  GIVEN/WHEN/THEN, code, paths stay English. A change's `design.md` and
  `tasks.md` are English.
- Every requirement cites its PRD source (US-xx-xx, AC-xx, DEC-xxx).
- No code during propose. Mark a task done only after its checks pass.

## Stack (do not change without an approved decision)

- Next.js 16 App Router with `src/`, React 19, TypeScript strict **~6.0
  (not 7)**, Tailwind 4, shadcn/ui (RTL).
- PostgreSQL with **Prisma 7.10 (not 8)**, `@prisma/adapter-pg`. Raw SQL only
  in `src/server/db` for row locks and the partial unique index.
- **next.config is replaced on Liara.** Only `output: "standalone"` survives the deploy. Do not
  use `cacheComponents`, `instant`, turbopack rules or other config-dependent features.
- **Liara free plan: a build must finish in 5 minutes.** `.npmrc` has `omit=dev`, so Liara installs only
  `dependencies`; anything `next build` needs (TypeScript, types, Tailwind) lives there. Locally install with
  `npm ci --include=dev` (or `npm install --include=dev`), or lint and tests have no tools.
- **No Prisma Migrate.** Its engine binary cannot be downloaded in every
  environment we use. Migrations are plain SQL files in `prisma/sql/`, applied
  by `npm run db:migrate` locally and by `src/instrumentation.ts` when the server
  starts (Liara runs a standalone build that skips `npm start`). The generated client in
  `src/generated/prisma` is committed; only Claude regenerates it
  (`npm run db:generate`) and adds SQL files. Never run `prisma migrate` or
  `prisma db push`.
- Database client: `import { db } from "@/server/db/client"` (server only).
- Staff access in route handlers: `requireAdmin()`, `requireStoreRole()`,
  `requireStoreManager()`, `requireStorePermission(category)` from
  `@/server/auth/guards`, wrapped in `withAccess()`.
- Better Auth (username) for staff; our own hashed cookie for the anonymous
  customer.
- Zod at every API boundary and for model output.
- Model through `ModelPort` only (`src/ports/model.ts`); provider from env;
  `MODEL_PROVIDER=fake` for local work without a key.
- Images through `MediaStoragePort` only.
- Live updates with SSE.
- Times stored in UTC; rules compute in the store time zone with Temporal;
  display Jalali with Persian digits via `Intl` (`src/lib/format.ts`).
- Vitest for unit tests.

## Project Structure

See `docs/architecture.md` §8. Key rules:

- `src/domain/**` imports only `src/domain/**` and `src/ports/**` — never
  `next`, `@prisma/client`, or `fetch`.
- Route handlers in `src/app/api/**` are thin: validate with the contract,
  check access, call a domain function, return.
- `src/contracts/` holds the Zod request/response schemas shared by pages and
  API.
- Phase-1 mock data lives only in `src/mocks/` (one file per area: `catalog.ts`
  Claude, `admin.ts` and `store.ts` Codex) and is removed when the screen is
  connected.
- shadcn's CLI cannot reach its registry from Claude's workspace, so the base
  components in `src/components/ui` were written by hand in shadcn style. If a
  missing shadcn component is needed, Codex may add it with
  `npx shadcn@latest add <name>` in a PR that touches only that new file.

## Design and RTL

- `<html lang="fa" dir="rtl">`; logical utilities only (`ms-*`, `me-*`,
  `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`). Never
  `ml-*`, `mr-*`, `left-*`, `right-*`, `text-left`, `text-right`.
- Colors, radius, and font only from tokens in `design.md` /
  `src/app/globals.css`. No hard-coded colors.
- Persian digits and Jalali dates in all product copy; correct half-space.
- UI text exactly as in PRD-05a/05b/05c and PRD-04 (labels in VL lists).
- Chat page: mobile-first and responsive. Panels: desktop.
- No «demo» or «sample data» banners in product screens.

## Secrets and Environment

- Never put a secret in code, chat, specs, or Git. Values live in the
  owner's Liara panel and each builder's local `.env`.
- `.env.example` lists names only (`docs/tech-stack.md` §3).
- `NEXT_PUBLIC_` variables are visible to everyone; never use them for
  secrets.

## Verification

Report real results in plain Persian:

- Every change: `npm run lint`, `npm run build`, `npm test`.
- UI: open the page at phone and desktop width, RTL, Persian text, empty,
  loading and error states.
- Data or API: also check the permission matrix for the touched routes.
- OpenSpec: `openspec validate --strict <change>`.
- Say plainly what you did not check.

## Definition of Done

- Behavior matches the PRD acceptance criteria and the approved change,
  including empty and error states.
- Checks pass; PR is small and only touches owned folders.
- `product.md` Delivery Status updated after archive.
- The owner was told in plain Persian what to open and try.

When a structural fact changes (folders, packages, commands, rules), update
this file in the same PR and tell the owner.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
