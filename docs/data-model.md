---
doc: docs/data-model.md — طرح پایگاه داده (نسخه یکپارچه)
project: Customer Support — AI Customer Support Assistant
version: 1.0
status: "Pending Review — پیش‌نویس یکپارچه برای ساخت؛ منتظر تأیید مالک محصول"
last_updated: 2026-12-03
source: PRD-04-DD 1.7 (فرهنگ داده منطقی، شامل CH-54 و v2)
change_note: "1.0 — CH-65: ادغام data-model 0.1 با افزوده v2 (DEC-326 تا DEC-329، DEC-340)، تصمیم‌های CH-54 (DEC-309، DEC-310، DEC-313، DEC-314، DEC-316 تا DEC-318)، جدول pending_job (DEC-288) و جدول‌های Better Auth (DEC-344)"
---

<div dir="rtl">

# ‏طرح پایگاه داده

> ‏**سطح این سند:** نگاشت محل‌های ذخیره منطقی PRD-04-DD (DS-01 تا DS-12) به جدول‌های PostgreSQL. نام و معنای فیلدها و مقادیر مجاز همان PRD-04-DD است. طرح اجرایی در `prisma/schema.prisma` نوشته می‌شود و صاحب آن Claude است (`docs/build-plan.md`).
>
> ‏**قواعد مشترک:** شناسه همه جدول‌ها UUID است (PostgreSQL 18: `uuidv7()`؛ اگر ۱۷: `gen_random_uuid()`) · همه زمان‌ها `timestamptz` · هر جدول ویرایش‌پذیر ستون `row_version` دارد · فهرست‌های VL به‌شکل enum · ستون `is_test` در مکالمه و رویداد همیشه `true` (CR-08) · نام جدول و ستون در Prisma با `@@map` و `@map` به snake_case.

## ‏۱. نگاشت DS به جدول

| ‏محل منطقی | ‏جدول‌ها |
|---|---|
| ‏DS-01 محصول و گونه | ‏`product`، `product_version`، `variant`، `variant_version` |
| ‏DS-02 موجودی | ‏`inventory_record` |
| ‏DS-03 دانش و سیاست | ‏`knowledge_source`، `knowledge_version` |
| ‏DS-04 سفارش نمونه | ‏`sample_order` |
| ‏DS-05 مکالمه | ‏`conversation`، `message`، `message_read`، `review_mark` |
| ‏DS-06 ارجاع | ‏`referral` |
| ‏DS-07 مورد مغایرت | ‏`discrepancy` |
| ‏DS-08 رویداد | ‏`event`، `event_write_failure` |
| ‏DS-09 تنظیمات، کاربران و مجوزها | ‏`store_settings`، `user`، `store_permission`، `setting_change` |
| ‏DS-10 تعریف ویژگی | ‏`attribute_def`، `attribute_def_version` |
| ‏DS-11 تصویر محصول | ‏`product_image` |
| ‏DS-12 رابطه محصول | ‏`product_relation` |
| ‏بستر | ‏`session`، `account`، `verification` (Better Auth)، `browser_token`، `pending_job`، `test_switch`، `setup_log` |

## ‏۲. جدول‌ها

### ‏DS-01 — محصول و گونه

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`product` | ‏`id`، `code` (یکتا، مثل P-1001)، `created_at` |
| ‏`product_version` | ‏`id`، `product_id`، `version_no`، `approval_status` (draft / approved)، `name`، `attribute_values` (jsonb: `{attributeId: value[]}`)، `price` (اختیاری، تومان)، `discount` (اختیاری)، `is_active`، `source`، `approved_at`، `approved_by`، `created_by`، `created_at` · یکتا: (`product_id`، `version_no`) · شاخص GIN روی `attribute_values` |
| ‏`variant` | ‏`id`، `product_id`، `created_at` |
| ‏`variant_version` | ‏`id`، `variant_id`، `version_no`، `approval_status`، `size`، `color`، `attribute_values` (jsonb، ویژگی‌های سطح گونه)، `is_active`، `source`، `approved_at`، `approved_by`، `created_at` |

- ‏مقدار ویژگی هنگام ذخیره با تعریف تأییدشده DS-10 سنجیده می‌شود؛ ویژگی بی‌مقدار «ثبت‌نشده» است.
- ‏گونه‌ای که موجودی تأییدشده ندارد فعال نمی‌شود (DEC-313).

### ‏DS-02 — موجودی (یک رکورد فعال برای هر گونه — DEC-314)

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`inventory_record` | ‏`id`، `variant_id`، `version_no`، `availability` (in_stock / out_of_stock، اختیاری)، `quantity` (≥ ۰، اختیاری)، `source`، `source_user_id`، `verified_at`، `approval_status`، `approved_by`، `active_in_check`، `created_at`، `row_version` |

- ‏CHECK: دست‌کم یکی از `availability` و `quantity` پر است و ناسازگار نیستند (DEC-81).
- ‏هر تأیید نسخه بعدی همان گونه است؛ رکورد متعارض تازه از پنل ساخته نمی‌شود. حالت «متعارض» فقط برای داده بارگذاری‌شده می‌ماند.
- ‏زمان تأیید بیش از ۵ دقیقه در آینده قید پایگاه داده نیست؛ `rules` آن را مغایرت می‌شمارد (DEC-79).
- ‏شاخص: (`variant_id`، `approval_status`، `active_in_check`).

### ‏DS-03 — دانش و سیاست («دانشنامه فروشگاه» در رابط — DEC-315)

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`knowledge_source` | ‏`id`، `created_at` |
| ‏`knowledge_version` | ‏`id`، `source_id`، `version_no`، `topic`، `body`، `valid_until` (اختیاری)، `approval_status`، `approved_at`، `approved_by`، `created_at` |

### ‏DS-04 — سفارش نمونه

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`sample_order` | ‏`id`، `order_code` (یکتا)، `status_text`، `scenario`، `delivery_due` (اختیاری)، `tracking_code` (اختیاری)، `items` (jsonb: نام محصول، گونه) |

### ‏DS-05 — مکالمه

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`conversation` | ‏`id`، `browser_token_id`، `channel` («وب نمایشی»)، `state` (VL-01)، `wait_type` (VL-02)، `clarify_turns`، `clarify_product_ref`، `owner_type` (system / support_group / admin)، `owner_user_id`، `has_human_history`، `topics` (VL-16[])، `last_topic`، `created_at`، `last_customer_message_at`، `last_state_change_at`، `is_test`، `row_version` |
| ‏`message` | ‏`id` (پیام مشتری: مرورگر می‌سازد)، `conversation_id`، `sender` (VL-08)، `body`، `body_normalized`، `created_at`، `delivery_status`، `source_refs` (jsonb؛ منبع، نسخه و زمان تأیید داده)، `check_result` (accepted / template)، `answer_type` (VL-11)، `understanding` (jsonb؛ فقط پیام مشتری)، `cards` (jsonb؛ فقط پیام دستیار: محصول، گونه، خط دلیل یا تفاوت)، `human_sender_id` |
| ‏`message_read` | ‏`conversation_id`، `user_id`، `last_read_at` · کلید: هر دو |
| ‏`review_mark` | ‏`id`، `message_id`، `user_id`، `mark` (VL-12)، `location` (bot_list / conversation_view)، `correct_answer` (اختیاری، ≤ ۲۰۰۰)، `created_at` |

- ‏شاخص: یک مکالمه باز برای هر `browser_token_id`؛ (`state`، `last_customer_message_at`).

### ‏DS-06 — ارجاع

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`referral` | ‏`id`، `conversation_id`، `reason` (VL-03)، `summary`، `summary_status` (pending / ready / failed)، `assistant_actions` (jsonb؛ از رویدادها)، `suggested_action`، `created_at`، `origin` (customer / system / admin)، `owner_type`، `owner_user_id`، `previous_referral_id`، `reopen_label` (VL-07)، `out_of_hours`، `status` (VL-04)، `outcome_basis` (VL-05)، `outcome_note`، `close_reason` (VL-06)، `closed_by`، `closed_at`، `search_text`، `row_version` |

- ‏فقط ارجاع موفق ردیف دارد؛ شکست ثبت در EV-10.
- ‏شاخص: (`status`، `created_at`)؛ `search_text`.

### ‏DS-07 — مورد مغایرت

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`discrepancy` | ‏`id`، `variant_id`، `type` (VL-09)، `created_at`، `origin_conversation_id`، `occurrence_count`، `customers_asked`، `last_occurred_at`، `status` (open / closed)، `close_method`، `close_reason`، `closed_by`، `closed_at` |

- ‏شاخص یکتای جزئی (`variant_id`، `type`) `WHERE status = 'open'` با مهاجرت SQL دستی؛ رخداد بعدی با `INSERT … ON CONFLICT … DO UPDATE`.

### ‏DS-08 — رویداد

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`event` | ‏`id`، `type` (EV-01 تا EV-33)، `conversation_id`، `occurred_at`، `actor_type`، `actor_user_id`، `source_version`، `usage` (jsonb)، `cost` (numeric؛ null = نامعلوم)، `duration_ms`، `is_test`، `fault_active`، `payload` (jsonb؛ بدون متن پیام) |
| ‏`event_write_failure` | ‏`id`، `event_type`، `occurred_at`، `error_code` |

- ‏شاخص: (`type`، `occurred_at`).

### ‏DS-09 — تنظیمات، کاربران و مجوزها

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`store_settings` | ‏یک ردیف: `store_name`، `timezone`، `freshness_threshold_minutes` (۱۵ تا ۶۰؛ null = تنظیم‌نشده؛ بدون پیش‌فرض — DEC-310)، `assistant_paused`، `working_hours` (jsonb)، `response_time_text`، `alt_contact_text`، `assistant_capabilities` (jsonb: `{recommend, alternatives, rescue}`)، `tone_style` (VL-20)، `tone_note` (≤ ۲۰۰)، `subscription_plan` (monthly)، `subscription_ends_at`، `row_version` |
| ‏`user` | ‏جدول کاربر Better Auth با ستون‌های افزوده: `id`، `name`، `first_name`، `last_name`، `username` (یکتا)، `email` (ساختگی و یکتا؛ برای Better Auth)، `email_verified`، `is_active`، `is_support_admin` (پنل ادمین)، `store_role` (VL-13: manager / staff / null)، `must_change_password`، `created_at`، `updated_at` |
| ‏`store_permission` | ‏`user_id`، `category` (VL-14)، `level` (edit / view)، `changed_by`، `changed_at` · کلید: (`user_id`، `category`) |
| ‏`setting_change` | ‏`id`، `setting_key`، `old_value`، `new_value`، `actor_user_id`، `changed_at` |

- ‏مدیر همه چیز را ویرایش می‌کند؛ کارمند بدون مجوز همه بخش‌ها را فقط می‌بیند جز «گزارش»، «اشتراک» و «کاربران و مجوزها» (DEC-316).
- ‏حساب مدیر و نقش ادمین پشتیبانی با `npm run account` ساخته می‌شوند؛ کارمند را مدیر می‌سازد (DEC-317).

### ‏DS-10 — تعریف ویژگی

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`attribute_def` | ‏`id`، `created_at` |
| ‏`attribute_def_version` | ‏`id`، `attribute_id`، `version_no`، `approval_status`، `name`، `value_type` (VL-18)، `allowed_values` (jsonb: `[{value, synonyms[]}]`)، `level` (product / variant)، `searchable`، `is_active`، `approved_at`، `approved_by`، `created_at` |

### ‏DS-11 — تصویر محصول

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`product_image` | ‏`id`، `product_id`، `version_no`، `approval_status`، `storage_key`، `card_key`، `color` (اختیاری)، `sort_order`، `is_primary`، `alt_text`، `approved_at`، `approved_by`، `created_at` · قید: یک تصویر اصلی تأییدشده برای هر محصول |

### ‏DS-12 — رابطه محصول

| ‏جدول | ‏ستون‌ها |
|---|---|
| ‏`product_relation` | ‏`id`، `from_product_id`، `to_product_id`، `type` (VL-19)، `origin`، `created_at` · یکتا: (`from`، `to`، `type`) |

### ‏جدول‌های بستر

| ‏جدول | ‏ستون‌ها | ‏مرجع |
|---|---|---|
| ‏`session`، `account`، `verification` | ‏طرح استاندارد Better Auth (رمز هش‌شده در `account`) | ‏DEC-344 |
| ‏`browser_token` | ‏`id`، `token_hash` (یکتا)، `created_at`، `last_seen_at` | ‏ENV-21 |
| ‏`pending_job` | ‏`id`، `type` (reply / summary)، `conversation_id`، `message_id`، `started_at`، `status` (open / done / failed)، `closed_at` | ‏DEC-288 |
| ‏`test_switch` | ‏`key`، `value`، `updated_at` | ‏ENV-45 |
| ‏`setup_log` | ‏`id`، `action`، `detail`، `performed_at` | ‏ENV-33 |

## ‏۳. نکات پیاده‌سازی

| ‏موضوع | ‏قاعده |
|---|---|
| ‏انتقال وضعیت | ‏فقط `transition()` در یک تراکنش با `SELECT … FOR UPDATE`؛ `row_version` یک واحد بالا می‌رود |
| ‏ثبت ارجاع | ‏ارجاع، تغییر وضعیت و پیام سیستم در یک تراکنش؛ رویداد پس از commit |
| ‏نسخه تأییدشده جاری | ‏آخرین ردیف `approved` برای هر شناسه پایدار |
| ‏بازنشانی | ‏`reset` همه جدول‌ها جز کاربران و جدول‌های Better Auth را خالی و `seed` را دوباره بارگذاری می‌کند |
| ‏seed | ‏کاتالوگ ۱۲ محصولی v2 با ویژگی‌ها، رابطه‌ها و موجودی (`design/prototype/sample-knowledge-base.md`)، دانشنامه، سفارش‌های ۱۲۳۴ و ۵۵۱، تنظیمات (آستانه ۶۰ دقیقه برای آزمون — DEC-310)، حساب‌های نمونه |

</div>
