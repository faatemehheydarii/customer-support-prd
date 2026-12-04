<div dir="rtl">

> **Latest:** read `docs/HANDOFF-SAEED-2026-12-04.md` first; it overrides this file where they differ.

# ‏شروع کار سعید با Codex

> ‏این فایل را سعید می‌خواند و بخش «پیام اول به Codex» را عیناً به Codex می‌دهد. همه اسناد دیگر داخل مخزن‌اند و Codex خودش آن‌ها را می‌خواند.

## ‏۱. کار تو در این چهار روز

‏تو با Codex **پنل ادمین** و **پنل فروشگاه** را می‌سازی. Claude پایه پروژه، صفحه گفت‌وگو، دستیار، پایگاه داده و استقرار را می‌سازد و همه PRها را ادغام می‌کند. تقسیم دقیق در `docs/build-plan.md` است.

## ‏۲. آماده‌سازی (یک بار)

1. ‏Node.js نسخه ۲۰.۱۹ یا بالاتر (ترجیحاً ۲۴)، Git و GitHub CLI نصب باشد.
2. ‏مخزن را بگیر و روی شاخه `build` برو:

```
git clone https://github.com/faatemehheydarii/customer-support-prd.git
cd customer-support-prd
git checkout build
npm install
npm install -g @fission-ai/openspec@latest
```

3. ‏فایل `.env.example` را کپی کن و نامش را `.env` بگذار. برای گام اول هیچ مقداری لازم نیست (`MODEL_PROVIDER=fake`).
4. ‏اجرا: `npm run dev` و باز کردن `http://localhost:3000`، `/admin` و `/store`.
5. ‏**برای گام دوم (اتصال به پایگاه داده):** یک PostgreSQL محلی (نسخه ۱۶ به بالا) بساز، آدرسش را در `DATABASE_URL` فایل `.env` بگذار و یک مقدار تصادفی برای `BETTER_AUTH_SECRET`. بعد:

```
npm run db:migrate
npm run db:seed
ACCOUNT_PASSWORD=<یک رمز> npm run account -- create --username admin1 --first سارا --last احمدی --admin
ACCOUNT_PASSWORD=<یک رمز> npm run account -- create --username manager --first مدیر --last فروشگاه --store manager
```

‏(در ویندوز PowerShell به‌جای `ACCOUNT_PASSWORD=...` اول `$env:ACCOUNT_PASSWORD="..."` بزن.) هرگز `prisma migrate` یا `prisma db push` اجرا نکن.
6. ‏برای اینکه بتوانی PR بدهی، آوا باید تو را در گیت‌هاب به مخزن اضافه کند (Collaborator با دسترسی Write).

## ‏۳. قواعد گیت (مهم)

- ‏هیچ‌وقت مستقیم روی `build` کامیت نکن.
- ‏برای هر کار: `git checkout build && git pull` ← `git checkout -b codex/<نام-تغییر>` ← کار ← `npm run lint && npm run build && npm test` ← push ← PR به `build`.
- ‏فقط پوشه‌های خودت را عوض کن: `src/app/admin/`، `src/app/store/`، `src/components/admin/`، `src/components/store/`، `src/app/api/admin/`، `src/app/api/store/`، `src/domain/admin/`، `src/domain/reference/`، `src/domain/settings/`، `src/mocks/admin.ts`، `src/mocks/store.ts` و پوشه تغییرهای OpenSpec خودت.
- ‏به فایل‌های مشترک دست نزن: `prisma/`، `src/contracts/`، `src/server/`، `src/components/ui/`، `src/components/shared/`، `src/lib/`، `package.json`. اگر لازم شد، در توضیح PR بنویس «needs contract change: …».
- ‏PR کوچک بده؛ هر تغییر OpenSpec یک PR.

## ‏۴. ترتیب کار پیشنهادی

| ‏روز | ‏تغییر OpenSpec | ‏استوری‌ها |
|---|---|---|
| ‏جمعه | ‏`add-admin-queue` | ‏صف اقدام SCR-10: US-03-01، US-03-02 (با داده نمونه) |
| ‏جمعه | ‏`add-admin-conversation` | ‏نمای مکالمه SCR-11: US-03-03، US-07-01 تا US-07-05، US-03-05، US-03-06 (با داده نمونه) |
| ‏شنبه | ‏`add-store-inventory` | ‏SCR-20، SCR-21: US-05-01، US-05-02 |
| ‏شنبه | ‏`add-store-catalog` | ‏SCR-22، SCR-23، SCR-28: US-05-03، US-08-05 |
| ‏شنبه | ‏`add-store-settings-users` | ‏SCR-24، SCR-25، SCR-27: US-02-03، US-04-06، US-08-06، US-05-04 |
| ‏یکشنبه | ‏اتصال پنل‌ها به API و پایگاه داده | ‏پس از آماده‌شدن طرح پایگاه داده و ورود از طرف Claude |
| ‏دوشنبه | ‏`add-bot-review-report` | ‏SCR-12، SCR-26: US-06-02، US-06-03، US-07-06 |

## ‏۵. پیام اول به Codex

‏این متن را عیناً به Codex بده:

</div>

```
You are joining an existing project. Work only in this repository, on top of
branch `build`.

Before doing anything, read completely:
1. AGENTS.md
2. docs/build-plan.md
3. product.md and design.md
4. docs/architecture.md, docs/data-model.md, docs/tech-stack.md
5. For the admin panel: prd/03 - PRD Sections/PRD-05b - Admin Panel.md,
   PRD-04-EP03 - Queue & Lifecycle.md, PRD-04-EP07 - Human Control.md,
   PRD-04-00 - Product-wide Rules & Don'ts.md, PRD-04-DD - Data Dictionary.md
6. For the store panel: PRD-05c - Store Management Panel.md,
   PRD-04-EP05 - Reference Data Management.md, PRD-04-EP02 - Inventory Validity.md,
   PRD-04-EP06 - Measurement & Audit.md, PRD-04-EP08 - Shopping Assistance.md
7. Visual reference: design/screens/ (files starting with Queue, Conversation,
   Bots, Store, Inventory, Products, Knowledge, Settings, Users, Report) and
   design/prototype/. Where they differ from the PRD, the PRD wins.

Your role: you are Codex, one of two builders. You build the support-admin
panel (src/app/admin) and the store panel (src/app/store). Claude builds
everything else and owns the shared files. Follow the ownership and Git rules
in AGENTS.md and docs/build-plan.md exactly: branch codex/<change-name> from
origin/build, small PRs to build, never edit shared files, never create
migrations.

Use OpenSpec for each change ($openspec-propose, $openspec-apply-change,
$openspec-verify-change, $openspec-archive-change). Specs cite PRD ids and
copy behavior and UI text from the PRD; do not invent anything.

Phase 1 (today): build the screens with mock data in src/mocks/admin.ts and
src/mocks/store.ts, using src/components/ui, src/components/shared and the
enums in src/contracts/enums.ts. Phase 2 (when Claude's database and auth
are merged): replace mocks with the real API.

Write the least code that works. No new npm packages without asking.

First task: summarize back to me, in plain Persian, (1) what you will build,
(2) which folders you may and may not edit, (3) your first change name and
the stories in it. Then wait for my confirmation before proposing.
```

<div dir="rtl">

## ‏۶. هماهنگی روزانه

- ‏هر بار PR دادی، لینکش را برای آوا بفرست؛ Claude بررسی و ادغام می‌کند.
- ‏اگر Codex جایی نیاز به تغییر فایل مشترک داشت یا PRD مبهم بود، به آوا بگو تا به Claude منتقل کند.
- ‏پیش از شروع هر کار تازه `git pull` روی `build` بزن تا کار Claude را داشته باشی.

</div>

## Real data for the admin panel (Dec 4)

The chat now stores real conversations. Instead of `src/mocks/admin.ts`, call the functions in
`src/server/admin/conversations.ts` (same shapes as the mock types), always after `requireAdmin()`:

- `listQueue(userId)` — SCR-10 rows
- `conversationDetail(conversationId, userId)` — SCR-11 (also marks it read)
- `takeOver`, `reply`, `handBack`, `closeConversation`, `setAssistantPaused` — EP-07 actions; each returns `{ ok }` or `{ ok: false, error }` with the Persian message to show

Call them from your server actions or `src/app/api/admin/*` route handlers. Do not edit `src/server/`; ask Claude in the PR if a shape or action is missing.

## Real data for the store panel (Dec 4)

Server functions in `src/server/store/` (call the guard first; each write returns `{ ok }` or
`{ ok: false, error }` with the Persian message to show next to the form):

| Screen | File | Read guard | Write guard |
|---|---|---|---|
| SCR-20, SCR-21 بررسی موجودی | `inventory.ts`: `listDiscrepancies`, `openDiscrepancyCount`, `variantInventory`, `saveInventory`, `closeWithoutFix` | `requireStoreRole()` | `requireStorePermission("inventory")` |
| SCR-22 محصولات و گونه‌ها, SCR-28 ویژگی‌ها | `catalog.ts`: `listProducts`, `productDetail`, `saveProduct`, `saveVariant`, `listAttributes`, `saveAttribute` | `requireStoreRole()` | `requireStorePermission("products")` |
| SCR-23 دانشنامه | `knowledge.ts`: `listKnowledge`, `knowledgeDetail`, `saveKnowledge` | `requireStoreRole()` | `requireStorePermission("knowledge")` |
| SCR-24 تنظیمات | `settings.ts`: `getSettings(includeSubscription)`, `updateSettings` | `requireStoreRole()` (subscription only for the manager) | `requireStorePermission("settings")` |
| SCR-25, SCR-27 کاربران | `users.ts`: `listStaff`, `createStaff`, `updateStaff`, `setStaffActive`, `resetStaffPassword` | `requireStoreManager()` | `requireStoreManager()` |
| SCR-26 گزارش | `report.ts`: `report(from, to)`, `eventsCsv(from, to)` | `requireStoreManager()` | — |

- «تأیید» = `approve: true`, «ذخیره پیش‌نویس» = `approve: false`. Send the version the form was opened
  with as `expectedVersion` / `expectedRowVersion`; a mismatch returns the «ویرایش هم‌زمان» error.
- The store panel is gated by `src/proxy.ts` (login, role). A staff account with a temporary password is
  sent to `/store/change-password?next=…` — please build that page (same form as the admin one).
- The menu hides items the role cannot see (DEC-316): staff see the first four; «کاربران و مجوزها» and
  «گزارش» are manager only.

## Product images (Dec 4)

In the SCR-22 product edit view, add `<ProductImages productId={id} canEdit={canEditProducts} />` from
`@/components/shared/product-images`. It uploads, removes and picks the primary image through
`/api/store/products/[productId]/images` (permission «محصولات و گونه‌ها»). The primary image replaces the
sample illustration in the demo store and in chat product cards.
