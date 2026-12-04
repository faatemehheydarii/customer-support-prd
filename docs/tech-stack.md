---
doc: docs/tech-stack.md — فهرست تک‌استک (نسخه یکپارچه)
project: Customer Support — AI Customer Support Assistant
version: 1.0
status: "Pending Review — منتظر تأیید مالک محصول"
last_updated: 2026-12-03
change_note: "1.0 — CH-65: Better Auth (DEC-344)، OpenSpec (DEC-343)، لیارا برای میزبانی، پایگاه داده، مدل و فضای ذخیره (DEC-345، DEC-346)، کتابخانه‌های تصویر (v2)، قاعده کد کمتر"
---

<div dir="rtl">

# ‏فهرست تک‌استک

> ‏**قاعده نسخه:** نسخه اصلی در `package.json` با `~` قفل می‌شود و `package-lock.json` در مخزن است. نسخه RC یا beta به کار نمی‌رود. هر بسته تازه فقط با تأیید (قاعده `AGENTS.md`).

## ‏۱. فهرست

| ‏لایه | ‏فناوری | ‏نسخه | ‏نقش |
|---|---|---|---|
| ‏زبان | ‏TypeScript (strict) | ‏**~6.0** (نه 7) | ‏زبان مشترک سرور و مرورگر |
| ‏اجرا | ‏Node.js | ‏24 LTS روی لیارا؛ محلی ≥ 20.19 | ‏اجرای سرور |
| ‏فریم‌ورک | ‏Next.js (App Router، runtime Node، `src/`) | ‏16.x | ‏صفحه‌ها و API در یک برنامه |
| ‏رابط | ‏React | ‏19.x | ‏کامپوننت‌ها |
| ‏استایل | ‏Tailwind CSS | ‏4.x | ‏کلاس‌های منطقی برای راست‌به‌چپ |
| ‏کامپوننت | ‏shadcn/ui با `--rtl` | ‏هم‌گام | ‏قطعات دیزاین سیستم |
| ‏قلم | ‏Vazirmatn (فایل محلی woff2) | ‏— | ‏قلم فارسی |
| ‏اعتبارسنجی | ‏Zod | ‏4.x | ‏ورودی API و خروجی مدل |
| ‏پایگاه داده | ‏PostgreSQL لیارا | ‏18 (یا 17) | ‏همه داده |
| ‏دسترسی به داده | ‏Prisma ORM + `@prisma/adapter-pg` + `pg` | ‏**7.10.x قفل‌شده (نه 8)** | ‏طرح و کوئری؛ مهاجرت با فایل‌های SQL در `prisma/sql` و `npm run db:migrate` (موتور Prisma Migrate همه‌جا دانلود نمی‌شود) |
| ‏ورود | ‏Better Auth + افزونه username | ‏1.x | ‏ورود کارکنان و نشست |
| ‏زمان | ‏`@js-temporal/polyfill` | ‏پایدار | ‏ساعات کاری و آستانه |
| ‏نمایش تاریخ | ‏`Intl.DateTimeFormat('fa-IR-u-ca-persian')` | ‏داخلی | ‏تاریخ شمسی و ارقام فارسی |
| ‏زنده | ‏SSE با `ReadableStream` | ‏داخلی | ‏به‌روزرسانی بدون تازه‌سازی |
| ‏مدل | ‏`fetch` داخلی روی API سازگار با OpenAI، پشت `ModelPort` | ‏— | ‏فهم، نگارش، خلاصه |
| ‏سرویس‌دهنده مدل | ‏هوش مصنوعی لیارا؛ جایگزین AvalAI | ‏— | ‏DEC-345 |
| ‏فضای ذخیره تصویر | ‏فضای ذخیره ابری لیارا (S3) با `@aws-sdk/client-s3` | ‏3.x | ‏تصویر محصول (DEC-346) |
| ‏پردازش تصویر | ‏sharp | ‏پایدار | ‏نسخه کارت و تشخیص نوع فایل |
| ‏میزبان | ‏پلتفرم ابری لیارا، برنامه Next.js، یک نمونه | ‏Node 24 | ‏اجرا، HTTPS، دامنه رایگان |
| ‏استقرار | ‏اتصال گیت‌هاب در پنل لیارا، شاخه `build` | ‏— | ‏استقرار خودکار |
| ‏آزمون | ‏Vitest | ‏پایدار | ‏قواعد، کاتالوگ، سنجش متن، مجوز |
| ‏کیفیت کد | ‏ESLint (پیش‌فرض Next.js) | ‏— | ‏`npm run lint` |
| ‏روش ساخت | ‏OpenSpec | ‏2.x | ‏چرخه هر قابلیت |

## ‏۲. آنچه عمداً نیست

| ‏ابزار | ‏چرا نیست |
|---|---|
| ‏Prisma 8، TypeScript 7 | ‏نسخه تازه و ناسازگار با دانش ابزارهای AI و Next.js؛ `npm install` بدون قفل همین‌ها را نصب می‌کند |
| ‏LangChain، Vercel AI SDK، SDK اختصاصی سرویس‌دهنده | ‏برای سه فراخوانی ساده لایه اضافه است و تعویض سرویس‌دهنده را سخت می‌کند |
| ‏پایگاه داده برداری، جست‌وجوی تصویری | ‏جست‌وجو در Prototype فیلتر و امتیاز قطعی است (DEC-324) |
| ‏انتخاب ابزار توسط مدل (function calling) | ‏ترتیب ابزارها را قاعده تعیین می‌کند (DEC-340) |
| ‏Redis و صف کار بیرونی | ‏یک نمونه برنامه؛ جدول `pending_job` کافی است |
| ‏مدیریت وضعیت سراسری (Redux و مانند آن) | ‏داده از سرور می‌آید؛ وضعیت محلی React کافی است |
| ‏سرویس پایش یا ثبت خطای خارجی، Vercel | ‏پرداخت خارجی ممکن نیست |
| ‏Spec Kit | ‏جایش را OpenSpec گرفت (DEC-343) |

## ‏۳. متغیرهای محیطی

> ‏فقط نام‌ها. مقدار را خود مالک در پنل لیارا و هر سازنده در `.env` محلی وارد می‌کند؛ هرگز در گیت یا چت.

| ‏نام | ‏کاربرد |
|---|---|
| ‏`DATABASE_URL` | ‏آدرس PostgreSQL |
| ‏`BETTER_AUTH_SECRET` | ‏رمز Better Auth (با `npx auth@latest secret`) |
| ‏`BETTER_AUTH_URL` | ‏آدرس برنامه، مثلاً آدرس `liara.run` |
| ‏`MODEL_PROVIDER` | ‏`openai-compatible` یا `fake` |
| ‏`MODEL_BASE_URL`، `MODEL_API_KEY`، `MODEL_NAME` | ‏هوش مصنوعی لیارا |
| ‏`MODEL_FALLBACK_BASE_URL`، `MODEL_FALLBACK_API_KEY`، `MODEL_FALLBACK_NAME` | ‏AvalAI (اختیاری) |
| ‏`MEDIA_PROVIDER` | ‏`liara` یا `local` |
| ‏`MEDIA_ENDPOINT`، `MEDIA_BUCKET`، `MEDIA_ACCESS_KEY`، `MEDIA_SECRET_KEY` | ‏فضای ذخیره لیارا |
| ‏`APP_ENV` | ‏`development` یا `test` |
| ‏`DEMO_REFRESH` | ‏هر مقدار تازه (مثلاً تاریخ): پیش از ارائه، موجودی نمونه‌ای که هنگام بارگذاری تازه بود دوباره تازه می‌شود؛ یک بار برای هر مقدار |
| ‏`SEED_DEMO` | ‏`true`: اگر کاتالوگ خالی باشد، هنگام شروع سرور داده‌ی نمونه بارگذاری می‌شود |
| ‏`BOOTSTRAP_ADMIN_USERNAME`، `BOOTSTRAP_ADMIN_PASSWORD`، `BOOTSTRAP_MANAGER_USERNAME`، `BOOTSTRAP_MANAGER_PASSWORD` | ‏ساخت حساب‌های اولیه هنگام شروع سرور، فقط اگر نام کاربری وجود نداشته باشد. رمزها را پس از اولین اجرا حذف کنید |

</div>
