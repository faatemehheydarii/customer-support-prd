// Shared value lists (PRD-04-DD DD.2). Labels are the exact UI wording.
// Owner: Claude. Change only by PR from claude/*.

export const CONVERSATION_STATES = ["S1", "S2", "S3", "S4", "S5", "S6"] as const; // VL-01
export type ConversationState = (typeof CONVERSATION_STATES)[number];

export const WAIT_TYPES = { clarify: "رفع ابهام", confirm: "تأیید حل" } as const; // VL-02
export type WaitType = keyof typeof WAIT_TYPES;

export const REFERRAL_REASONS = {
  customer_request: "درخواست مشتری",
  no_valid_answer: "پاسخ معتبر نبود",
  out_of_scope: "خارج از اختیار دستیار",
  clarify_failed: "ابهام حل نشد",
  assistant_paused: "دستیار متوقف است",
  reopened: "بازگشایی",
  admin_takeover: "تحویل به درخواست ادمین",
} as const; // VL-03
export type ReferralReason = keyof typeof REFERRAL_REASONS;

export const REFERRAL_STATUSES = {
  open: "باز",
  closed_resolved: "بسته — حل‌شده",
  closed_unconfirmed: "بسته — بدون تأیید",
  handed_back: "واگذارشده به دستیار",
} as const; // VL-04
export type ReferralStatus = keyof typeof REFERRAL_STATUSES;

export const OUTCOME_BASES = { customer_confirmed: "تأیید مشتری", admin_recorded: "ثبت ادمین", unconfirmed: "بدون تأیید" } as const; // VL-05
export type OutcomeBasis = keyof typeof OUTCOME_BASES;

export const UNCONFIRMED_CLOSE_REASONS = { no_reply: "پاسخ مشتری نیامد", gave_up: "مشتری منصرف شد", other: "دیگر" } as const; // VL-06
export type UnconfirmedCloseReason = keyof typeof UNCONFIRMED_CLOSE_REASONS;

export const REOPEN_LABELS = { new_topic: "موضوع جدید", continuation: "ادامه", unclear: "نامشخص" } as const; // VL-07
export type ReopenLabel = keyof typeof REOPEN_LABELS;

export const SENDERS = { customer: "مشتری", assistant: "دستیار", support: "پشتیبان", system: "سیستم" } as const; // VL-08
export type Sender = keyof typeof SENDERS;

export const DISCREPANCY_TYPES = {
  threshold_unset: "آستانه تنظیم نشده",
  no_source: "منبع ندارد",
  invalid_verified_at: "زمان تأیید نامعتبر",
  conflicting: "اطلاعات متعارض",
  stale: "قدیمی شده",
} as const; // VL-09
export type DiscrepancyType = keyof typeof DISCREPANCY_TYPES;

export const STOCK_RESULTS = { in_stock: "موجود", out_of_stock: "ناموجود", unknown: "نامشخص", conflicting: "متعارض" } as const; // VL-10
export type StockResult = keyof typeof STOCK_RESULTS;

export const ANSWER_TYPES = {
  knowledge: "دانشی",
  no_answer: "نبود پاسخ",
  partial: "پاسخ بخشی",
  catalog: "پیشنهاد کاتالوگ",
  sample_order: "سفارش نمونه",
} as const; // VL-11
export type AnswerType = keyof typeof ANSWER_TYPES;

export const REVIEW_MARKS = { correct: "پاسخ درست بود", incorrect: "پاسخ نادرست بود", should_handoff: "باید به پشتیبان می‌رسید" } as const; // VL-12
export type ReviewMark = keyof typeof REVIEW_MARKS;

export const STORE_ROLES = { manager: "مدیر", staff: "کارمند" } as const; // VL-13
export type StoreRole = keyof typeof STORE_ROLES;

export const PERMISSION_CATEGORIES = {
  inventory: "بررسی موجودی",
  products: "محصولات و گونه‌ها",
  knowledge: "دانشنامه فروشگاه",
  settings: "تنظیمات",
} as const; // VL-14
export type PermissionCategory = keyof typeof PERMISSION_CATEGORIES;

export const INTENTS = {
  knowledge_question: "پرسش دانشی",
  find_product: "یافتن محصول",
  stock_question: "پرسش موجودی",
  order_question: "پرسش سفارش",
  action_request: "درخواست اقدام",
  human_request: "درخواست انسان",
  compare_or_doubt: "مقایسه یا تردید",
  chitchat: "احوال‌پرسی یا نامرتبط",
} as const; // VL-15
export type Intent = keyof typeof INTENTS;

export const TOPICS = {
  shipping: "ارسال",
  payment: "پرداخت",
  return_exchange: "مرجوعی و تعویض",
  size: "سایز و اندازه",
  product_details: "مشخصات محصول",
  stock: "موجودی",
  price: "قیمت",
  order: "سفارش",
  other: "سایر",
} as const; // VL-16
export type Topic = keyof typeof TOPICS;

export const OBSTACLES = {
  price: "قیمت",
  out_of_stock: "ناموجودی",
  size_doubt: "تردید در سایز",
  choice_doubt: "تردید میان گزینه‌ها",
  missing_info: "کمبود اطلاعات محصول",
  shipping: "ارسال",
  return_exchange: "مرجوعی و تعویض",
  general_doubt: "تردید کلی",
} as const; // VL-17
export type Obstacle = keyof typeof OBSTACLES;

export const ATTRIBUTE_VALUE_TYPES = { list: "فهرست مقدار", number: "عدد", text: "متن کوتاه" } as const; // VL-18
export type AttributeValueType = keyof typeof ATTRIBUTE_VALUE_TYPES;

export const RELATION_TYPES = { similar: "مشابه", alternative: "جایگزین", complementary: "مکمل" } as const; // VL-19
export type RelationType = keyof typeof RELATION_TYPES;

export const TONE_STYLES = { formal: "رسمی", casual: "صمیمی" } as const; // VL-20
export type ToneStyle = keyof typeof TONE_STYLES;

export const RESCUE_OUTCOMES = { continued: "ادامه گفت‌وگو", answered: "پاسخ گرفت", handed_off: "ارجاع شد", unknown: "نامعلوم" } as const; // VL-21
export type RescueOutcome = keyof typeof RESCUE_OUTCOMES;

export const APPROVAL_STATUSES = { draft: "منتظر تأیید", approved: "تأییدشده" } as const; // DEC-307 label
export type ApprovalStatus = keyof typeof APPROVAL_STATUSES;
