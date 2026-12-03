<div dir="rtl">

# دستیار هوشمند پشتیبانی مشتری

‏AI-Powered Customer Support Assistant for E-commerce *(نام کاری — Q-08)*

‏شاخه **`build`** کد محصول (نسخه v2) و همه اسناد را دارد. شروع از اینجا:

| ‏فایل | ‏برای چه |
|---|---|
| ‏`AGENTS.md` | ‏قواعد ساخت برای Claude و Codex |
| ‏`docs/build-plan.md` | ‏تقسیم کار، قواعد گیت، تقویم ۱۳ تا ۱۶ آذر |
| ‏`docs/START-SAEED.md` | ‏شروع کار سعید با Codex |
| ‏`docs/architecture.md`، `docs/data-model.md`، `docs/tech-stack.md` | ‏معماری، پایگاه داده، فناوری‌ها |
| ‏`product.md`، `design.md` | ‏معرفی محصول و سیستم طراحی |
| ‏`prd/` | ‏PRD و Master Index (منبع حقیقت رفتار) |
| ‏`design/` | ‏دیزاین سیستم، صفحه‌ها و پروتوتایپ (مرجع دیداری) |
| ‏`openspec/` | ‏چرخه OpenSpec هر قابلیت |

## ‏اجرا

```
npm install
cp .env.example .env
npm run dev
```

‏نشانی‌ها: `/` فروشگاه نمایشی · `/chat` گفت‌وگو · `/admin` پنل ادمین · `/store` پنل فروشگاه.

## ‏شاخه‌ها

| ‏شاخه | ‏معنا |
|---|---|
| ‏`build` | ‏ادغام کد و اسناد ساخت؛ لیارا از این شاخه مستقر می‌کند |
| ‏`v2` | ‏PRD و طراحی v2 پیش از شروع ساخت |
| ‏`v1`، `main` | ‏همه کارها تا CH-56 |
| ‏`archive/pre-ch54` | ‏بایگانی |

</div>
