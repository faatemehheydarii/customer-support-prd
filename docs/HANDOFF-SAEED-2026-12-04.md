# Handoff for Saeed's Codex — Friday 13 Azar (Dec 4), evening

> **خلاصه برای اوا و سعید:** این فایل وضعیت فعلی پروژه را بعد از کارهای امروز می‌گوید: چه چیزی ساخته شده، کدام کارها از سعید به Claude منتقل شد، چه کارهایی برای سعید مانده و چه قانون‌هایی نباید شکسته شود. کدکس سعید قبل از هر کاری این فایل را کامل بخواند.

Read this file completely before your next task. It overrides older notes in `docs/START-SAEED.md`
and `docs/build-plan.md` where they differ. Start every task from the latest `origin/build`.

---

## 1. Git rules (unchanged, but please follow them)

- Work on a branch `codex/<change-name>` from the latest `origin/build`. Open a PR to `build`.
- **Do not merge PRs yourself.** Claude reviews and merges every PR. PR #1 and PR #15 were merged
  without review; please stop doing this. Each merge restarts the Liara deploy, so unreviewed merges
  can break or delay the live site.
- Before every PR: `npm run lint`, `npm run build`, `npm test` must pass.
- Do not edit shared files: `prisma/`, `src/contracts/`, `src/server/`, `src/components/ui/`,
  `src/components/shared/`, `src/lib/`, `src/proxy.ts`, `package.json`. If you need a change there,
  write «needs contract change: …» in the PR description.

## 2. Liara rules (new, learned today)

- **Liara replaces `next.config` at deploy.** Only `output: "standalone"` survives.
  - Do **not** use `export const instant`, `cacheComponents`, turbopack rules or any feature that
    depends on `next.config`. Three `instant` exports broke the build and were removed.
  - Tailwind runs through `postcss.config.mjs`.
- Pages that read the database must be dynamic: add `export const dynamic = "force-dynamic";`.
- Liara runs a standalone build that skips `npm start`. Migrations, demo seed and first accounts run at
  server start from `src/instrumentation.ts`. Never run `prisma migrate` or `prisma db push`.
- Live site: https://customersupport.liara.run · chat `/chat` · admin `/admin` · store `/store`.

## 3. Login and access (final arrangement)

- **Admin panel:** your own login, guard and pages stay as they are: `/admin/login`,
  `src/app/admin/access.ts` (`requireAdminPage`), `/admin/access-denied`, `/admin/change-password`,
  logout in `AdminPanelControls`. `/login/admin` only redirects to `/admin/login`.
- **Store panel:** guarded by `src/proxy.ts` (Claude). Not signed in → `/login/store?next=…`.
  Signed in without a store role → `/denied?panel=store`. A staff account with a temporary password
  (`mustChangePassword`) → `/store/change-password?next=…` (**page still to build — yours, see §6**).
  Sign-out in the store panel is in `PanelShell`.
- Server actions and route handlers must still check access themselves with the guards from
  `@/server/auth/guards` (`requireStoreRole`, `requireStoreManager`, `requireStorePermission(category)`,
  `requireAdmin`). The proxy only protects page navigation.

## 4. Product decisions made today (PRD and Master Index already updated)

| Decision | What changed |
|---|---|
| DEC-348 | Chat header: store icon and name link back to the demo store. The store opens the chat in a new tab. |
| DEC-349 | Stock answers do **not** show the verification time to the customer. Panels still show it. |
| DEC-350 | Chat: topic chips are a fixed bar under the header, always visible, five chips: «پیشنهاد محصول» · «موجودی محصول» · «هزینه و زمان ارسال» · «پیگیری سفارش» · «مرجوعی کالا». New welcome text introduces recommendations and alternatives. |
| DEC-351 | The «نمایشی» tag inside sample-order answers is removed; the header label is enough. |

Master Index is now 1.26 (CH-66 … CH-69). Read `prd/00 - Master Project Index.md` §6 for the full text.

## 5. What is built (do not rebuild)

**Claude:**
- Chat page on real data, assistant pipeline (understanding with the Liara model or the fake model,
  deterministic rules, text check, referral with retries, confirm/reopen, discrepancies, events),
  recommendations, alternatives, purchase rescue (US-08-03), capability switches from settings.
- Demo storefront reading approved active products from the database; sample illustrations in
  `public/products/<code>.svg`; real product images through upload (§7).
- Server data layers:
  - Admin: `src/server/admin/conversations.ts` — `listQueue`, `conversationDetail`, `takeOver`,
    `reply`, `handBack`, `closeConversation`, `setAssistantPaused`, `pauseState`, `botConversations`.
  - Store: `src/server/store/` — `inventory.ts`, `catalog.ts`, `knowledge.ts`, `settings.ts`,
    `users.ts`, `report.ts`, `images.ts` (table in `docs/START-SAEED.md`).
- **Taken over from your list today (already merged, do not redo):**
  - Store **SCR-20 «بررسی موجودی»** (`src/app/store/page.tsx`) and **SCR-21 variant stock correction**
    (`src/app/store/inventory/[variantId]/page.tsx`, `src/app/store/inventory-actions.ts`,
    `src/components/store/inventory-form.tsx`).
  - Admin **SCR-12 «گفت‌وگوهای دستیار» on real data** (`src/app/admin/(panel)/bot-conversations/page.tsx`
    now uses `botConversations()`; your component and `buildBotReviewItems` are unchanged).
  - Admin **pause / resume the assistant** (R0-a + W4 + banner): `src/components/admin/assistant-pause-control.tsx`,
    `src/app/admin/assistant-actions.ts`, wired into your `AdminPanelControls` and `(panel)/layout.tsx`.

**Codex (merged):** admin queue (SCR-10), conversation detail and actions (SCR-11) on real data, admin
login/access/change-password, bot review page.

## 6. What is left for Codex — store panel pages

All server functions exist. Build the pages on real data, no mocks. Menu labels and texts from
PRD-05c. Each write returns `{ ok: true }` or `{ ok: false, error }` — show `error` next to the form.
«تأیید» = `approve: true`, «ذخیره پیش‌نویس» = `approve: false`; pass the version the form was opened
with (`expectedVersion` / `expectedRowVersion`) so concurrent edits are rejected.

| Priority | Screen | Route (suggested) | Server functions | Write guard |
|---|---|---|---|---|
| 1 | SCR-22 محصولات و گونه‌ها (list + edit) | `/store/products`, `/store/products/[id]` | `listProducts`, `productDetail`, `saveProduct`, `saveVariant`, `listAttributes` | `requireStorePermission("products")` |
| 1 | — product images inside SCR-22 edit | (component) | `<ProductImages productId={id} canEdit={…} />` from `@/components/shared/product-images` | handled by its API |
| 2 | SCR-24 تنظیمات | `/store/settings` | `getSettings(isManager)`, `updateSettings` | `requireStorePermission("settings")` |
| 3 | SCR-23 دانشنامه فروشگاه | `/store/knowledge`, `/store/knowledge/[id]` | `listKnowledge`, `knowledgeDetail`, `saveKnowledge` | `requireStorePermission("knowledge")` |
| 4 | SCR-25 / SCR-27 کاربران و مجوزها | `/store/users`, `/store/users/[id]` | `listStaff`, `createStaff`, `updateStaff`, `setStaffActive`, `resetStaffPassword` | `requireStoreManager()` |
| 5 | SCR-26 گزارش + CSV | `/store/report` (+ a route handler for CSV) | `report(from, to)`, `eventsCsv(from, to)` | `requireStoreManager()` |
| 6 | Store change password | `/store/change-password` | Better Auth `changePassword`, then set `mustChangePassword: false` — **needs contract change** (ask Claude for a server function in `src/server/store/users.ts`; do not write to the DB from the page) | signed-in user |
| 7 | SCR-28 ویژگی‌های کاتالوگ | `/store/attributes` | `listAttributes`, `saveAttribute` | `requireStorePermission("products")` |

Notes:
- In SCR-22, a variant row's «اصلاح موجودی» links to the existing SCR-21 page:
  `/store/inventory/[variantId]`.
- Menu (DEC-316): staff see the first four items only; «کاربران و مجوزها» and «گزارش» are manager-only.
  The store layout is `src/app/store/layout.tsx` (yours); it currently shows all items — filter by role.
- Staff without the edit permission see pages read-only (disable actions, do not hide the page).
- Use `export const dynamic = "force-dynamic";` on every store page.

## 7. Product images

- API: `GET/POST/DELETE/PATCH /api/store/products/[productId]/images` (upload field `file`).
- Files go to Liara object storage (`MEDIA_PROVIDER=liara`) and are served from `/api/media/...`.
- The primary image replaces the sample illustration in the store and in chat cards.
- New packages approved by the owner today: `@aws-sdk/client-s3`, `sharp`. Do not add others without approval.

## 8. Demo data

- Freshness threshold is 60 minutes, so sample stock goes stale an hour after seeding — this is correct
  behaviour. To refresh before testing or the meeting, the owner sets `DEMO_REFRESH` in Liara to a new value.
- Accounts on Liara: `admin` (support admin) and `manager` (store manager). Passwords are only in Liara.
- Test the customer side in a private window: the chat keeps one conversation per browser.

## 9. Before you open each PR

1. `git fetch origin && git rebase origin/build` (or merge) — no conflicts with Claude's files.
2. `npm run lint && npm run build && npm test`.
3. Only your folders changed (`src/app/store/**` except the SCR-20/21 files above, `src/components/store/**`
   except `inventory-form.tsx`, `src/app/admin/**`, `src/components/admin/**`, `src/domain/admin/**`,
   `openspec/changes/<your-change>/`).
4. No `instant`, no `cacheComponents`, no mocks for screens that have server functions.
5. In the PR description: what you built, what you tested, anything you could not test.
