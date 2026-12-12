import type {
  ConversationState,
  OutcomeBasis,
  ReferralReason,
  ReopenLabel,
  Sender,
  Topic,
} from "@/contracts/enums";
import type { ProductCard } from "@/contracts/chat";

export type MockAdminAssignee = {
  id: string;
  name: string;
  isCurrentUser: boolean;
};

export type MockAdminQueueItem = {
  routeKey: string;
  conversationId: string;
  referralId: string;
  state: ConversationState;
  referralReason: ReferralReason;
  referralOpenedAt: string;
  lastUnansweredAt?: string;
  closedAt?: string;
  latestCustomerMessage: string;
  customerMessages: string[];
  productNames: string[];
  variantNames: string[];
  sampleOrderIds: string[];
  assignee?: MockAdminAssignee;
  unread: boolean;
  hasHumanHistory: boolean;
};

export type MockAdminConversationMessage = {
  id: string;
  sender: Sender;
  body: string;
  createdAt: string;
  source?: { title: string; version: number; templated?: boolean };
  cards?: ProductCard[];
  afterCards?: string;
  review?: {
    mark: "correct" | "incorrect" | "should_handoff";
    correctAnswer: string | null;
  };
};

export type MockAdminBotResponseType =
  | "no-answer"
  | "templated"
  | "unknown-stock"
  | "out-of-scope";

export type MockAdminConversationDetail = {
  routeKey: string;
  conversationId: string;
  topic?: Topic;
  summary: string | null;
  relatedVariant?: { productName: string; variantName: string };
  sampleOrderId?: string;
  missingInfo: string[];
  /** v3 (PRD-05b §5b.v3): channel, store, needs and products shown — so the customer need not repeat. */
  context?: string[];
  assistantActions: string[];
  suggestedAction?: string;
  messages: MockAdminConversationMessage[];
  botResponseTypes?: MockAdminBotResponseType[];
  reviewedResponseCount?: number;
  previousReferral?: {
    referralId: string;
    result: string;
    closedAt: string;
    messages: MockAdminConversationMessage[];
  };
  closure?: {
    result: string;
    basis: OutcomeBasis;
    reason: string;
    reopenLabel?: ReopenLabel;
    closedAt: string;
  };
};

export const mockQueueNow = "2026-12-04T11:30:00+03:30";
const mockQueueTimestamp = new Date(mockQueueNow).getTime();
const minutesAgo = (minutes: number) => new Date(mockQueueTimestamp - minutes * 60_000).toISOString();
const hoursAgo = (hours: number) => minutesAgo(hours * 60);

const currentAdmin: MockAdminAssignee = { id: "admin-sara", name: "سارا رحیمی", isCurrentUser: true };
const otherAdmin: MockAdminAssignee = { id: "admin-maryam", name: "مریم احمدی", isCurrentUser: false };

export const mockAdminQueue: MockAdminQueueItem[] = [
  {
    routeKey: "c-2481",
    conversationId: "گفت‌وگو ۲۴۸۱",
    referralId: "ارجاع ۸۰۱",
    state: "S3",
    referralReason: "no_valid_answer",
    referralOpenedAt: hoursAgo(3),
    lastUnansweredAt: hoursAgo(2.5),
    latestCustomerMessage: "برای مانتو مشکی سایز ۳۸ موجودی دارید؟",
    customerMessages: ["برای مانتو مشکی سایز ۳۸ موجودی دارید؟", "ارسال به تهران چند روز طول می‌کشد؟"],
    productNames: ["مانتو الف"],
    variantNames: ["مشکی، سایز ۳۸"],
    sampleOrderIds: ["سفارش نمونه ۱۲۴"],
    unread: false,
    hasHumanHistory: false,
  },
  {
    routeKey: "c-2482",
    conversationId: "گفت‌وگو ۲۴۸۲",
    referralId: "ارجاع ۸۰۲",
    state: "S3",
    referralReason: "customer_request",
    referralOpenedAt: hoursAgo(2),
    lastUnansweredAt: hoursAgo(1.25),
    latestCustomerMessage: "می‌خواهم با پشتیبان صحبت کنم.",
    customerMessages: ["می‌خواهم با پشتیبان صحبت کنم."],
    productNames: [],
    variantNames: [],
    sampleOrderIds: [],
    unread: true,
    hasHumanHistory: false,
  },
  {
    routeKey: "c-2483",
    conversationId: "گفت‌وگو ۲۴۸۳",
    referralId: "ارجاع ۸۰۳",
    state: "S3",
    referralReason: "clarify_failed",
    referralOpenedAt: hoursAgo(2),
    lastUnansweredAt: hoursAgo(1.75),
    latestCustomerMessage: "برای مانتو الف سایز ۳۸ راهنمایی می‌خواهم.",
    customerMessages: ["برای مانتو الف سایز ۳۸ راهنمایی می‌خواهم."],
    productNames: ["مانتو الف"],
    variantNames: ["مشکی، سایز ۳۸"],
    sampleOrderIds: ["سفارش نمونه ۱۲۵"],
    unread: true,
    hasHumanHistory: false,
  },
  {
    routeKey: "c-2479",
    conversationId: "گفت‌وگو ۲۴۷۹",
    referralId: "ارجاع ۷۹۸",
    state: "S4",
    referralReason: "clarify_failed",
    referralOpenedAt: hoursAgo(1.5),
    lastUnansweredAt: minutesAgo(42),
    latestCustomerMessage: "منظورم رنگ کرم بود، نه سفید.",
    customerMessages: ["مانتو رنگ روشن دارید؟", "منظورم رنگ کرم بود، نه سفید."],
    productNames: ["مانتو ب"],
    variantNames: ["کرم، سایز M"],
    sampleOrderIds: [],
    assignee: currentAdmin,
    unread: true,
    hasHumanHistory: true,
  },
  {
    routeKey: "c-2476",
    conversationId: "گفت‌وگو ۲۴۷۶",
    referralId: "ارجاع ۷۹۵",
    state: "S4",
    referralReason: "assistant_paused",
    referralOpenedAt: hoursAgo(1),
    lastUnansweredAt: minutesAgo(12),
    latestCustomerMessage: "وضعیت سفارش ۴۵۶ را می‌فرمایید؟",
    customerMessages: ["وضعیت سفارش ۴۵۶ را می‌فرمایید؟"],
    productNames: [],
    variantNames: [],
    sampleOrderIds: ["۴۵۶"],
    assignee: otherAdmin,
    unread: false,
    hasHumanHistory: true,
  },
  {
    routeKey: "c-2460",
    conversationId: "گفت‌وگو ۲۴۶۰",
    referralId: "ارجاع ۷۷۲",
    state: "S5",
    referralReason: "customer_request",
    referralOpenedAt: hoursAgo(8),
    closedAt: minutesAgo(15),
    latestCustomerMessage: "ممنون، مشکلم حل شد.",
    customerMessages: ["برای تعویض سایز راهنمایی می‌خواستم.", "ممنون، مشکلم حل شد."],
    productNames: ["مانتو الف"],
    variantNames: ["مشکی، سایز M"],
    sampleOrderIds: ["سفارش نمونه ۱۱۸"],
    assignee: currentAdmin,
    unread: false,
    hasHumanHistory: true,
  },
  {
    routeKey: "c-2451",
    conversationId: "گفت‌وگو ۲۴۵۱",
    referralId: "ارجاع ۷۶۳",
    state: "S6",
    referralReason: "reopened",
    referralOpenedAt: hoursAgo(30),
    closedAt: hoursAgo(24),
    latestCustomerMessage: "فعلاً نیازی به پیگیری نیست.",
    customerMessages: ["پیگیری سفارش انجام شد.", "فعلاً نیازی به پیگیری نیست."],
    productNames: [],
    variantNames: [],
    sampleOrderIds: ["۱۲۳"],
    assignee: otherAdmin,
    unread: false,
    hasHumanHistory: true,
  },
  {
    routeKey: "c-2442",
    conversationId: "گفت‌وگو ۲۴۴۲",
    referralId: "ارجاع ۷۵۴",
    state: "S5",
    referralReason: "no_valid_answer",
    referralOpenedAt: hoursAgo(36),
    closedAt: hoursAgo(28),
    latestCustomerMessage: "پاسخ دستیار کافی بود.",
    customerMessages: ["پاسخ دستیار کافی بود."],
    productNames: ["کیف دستی"],
    variantNames: ["قهوه‌ای"],
    sampleOrderIds: [],
    unread: false,
    hasHumanHistory: false,
  },
  {
    routeKey: "c-2439",
    conversationId: "گفت‌وگو ۲۴۳۹",
    referralId: "ارجاع ۷۵۱",
    state: "S1",
    referralReason: "customer_request",
    referralOpenedAt: hoursAgo(4),
    latestCustomerMessage: "سفارش من چه زمانی می‌رسد؟",
    customerMessages: ["سفارش من چه زمانی می‌رسد؟"],
    productNames: [],
    variantNames: [],
    sampleOrderIds: ["۴۵۶"],
    unread: false,
    hasHumanHistory: false,
  },
  {
    routeKey: "c-2438",
    conversationId: "گفت‌وگو ۲۴۳۸",
    referralId: "",
    state: "S2",
    referralReason: "no_valid_answer",
    referralOpenedAt: hoursAgo(6),
    lastUnansweredAt: hoursAgo(5),
    latestCustomerMessage: "ارسال به شیراز چند روز طول می‌کشد؟",
    customerMessages: ["ارسال به شیراز چند روز طول می‌کشد؟"],
    productNames: [],
    variantNames: [],
    sampleOrderIds: [],
    unread: false,
    hasHumanHistory: false,
  },
  {
    routeKey: "c-2437",
    conversationId: "گفت‌وگو ۲۴۳۷",
    referralId: "",
    state: "S6",
    referralReason: "no_valid_answer",
    referralOpenedAt: hoursAgo(18),
    closedAt: hoursAgo(12),
    latestCustomerMessage: "می‌توانید سفارش من را تغییر دهید؟",
    customerMessages: ["می‌توانید سفارش من را تغییر دهید؟"],
    productNames: [],
    variantNames: [],
    sampleOrderIds: [],
    unread: false,
    hasHumanHistory: false,
  },
];

function message(
  routeKey: string,
  index: number,
  sender: Sender,
  body: string,
  createdAt: string,
  source?: MockAdminConversationMessage["source"],
): MockAdminConversationMessage {
  return { id: `${routeKey}-${index}`, sender, body, createdAt, ...(source ? { source } : {}) };
}

export const mockAdminConversationDetails: MockAdminConversationDetail[] = [
  {
    routeKey: "c-2442",
    conversationId: "گفت‌وگو ۲۴۴۲",
    summary: "موجودی کیف قهوه‌ای مشخص نبود و مشتری پاسخ را کافی دانست.",
    relatedVariant: { productName: "کیف دستی", variantName: "قهوه‌ای" },
    missingInfo: [],
    assistantActions: ["موجودی گونه بررسی شد"],
    botResponseTypes: ["unknown-stock"],
    reviewedResponseCount: 0,
    messages: [
      message("c-2442", 1, "customer", "برای کیف قهوه‌ای موجودی دارید؟", hoursAgo(36)),
      message("c-2442", 2, "assistant", "موجودی تأییدشدهٔ این گونه مشخص نیست.", hoursAgo(35), {
        title: "اطلاعات موجودی",
        version: 3,
      }),
      message("c-2442", 3, "customer", "پاسخ دستیار کافی بود.", hoursAgo(28)),
      message("c-2442", 4, "system", "مکالمه با تأیید مشتری بسته شد.", hoursAgo(28)),
    ],
    closure: {
      result: "حل‌شده",
      basis: "customer_confirmed",
      reason: "مشتری پاسخ را کافی دانست",
      closedAt: hoursAgo(28),
    },
  },
  {
    routeKey: "c-2439",
    conversationId: "گفت‌وگو ۲۴۳۹",
    summary: null,
    missingInfo: [],
    assistantActions: [],
    botResponseTypes: ["no-answer"],
    messages: [
      message("c-2439", 1, "customer", "سفارش من چه زمانی می‌رسد؟", hoursAgo(4)),
    ],
  },
  {
    routeKey: "c-2438",
    conversationId: "گفت‌وگو ۲۴۳۸",
    summary: "دستیار دربارهٔ زمان ارسال به شیراز پاسخ قالبی داده است.",
    missingInfo: [],
    assistantActions: [],
    botResponseTypes: ["templated"],
    reviewedResponseCount: 0,
    messages: [
      message("c-2438", 1, "customer", "ارسال به شیراز چند روز طول می‌کشد؟", hoursAgo(6)),
      message("c-2438", 2, "assistant", "زمان ارسال را از راهنمای فروشگاه بررسی کنید.", hoursAgo(5), {
        title: "پاسخ قالبی پشتیبانی",
        version: 1,
        templated: true,
      }),
    ],
  },
  {
    routeKey: "c-2437",
    conversationId: "گفت‌وگو ۲۴۳۷",
    summary: "درخواست تغییر سفارش خارج از اختیار دستیار بود.",
    missingInfo: [],
    assistantActions: [],
    botResponseTypes: ["out-of-scope"],
    reviewedResponseCount: 1,
    messages: [
      message("c-2437", 1, "customer", "می‌توانید سفارش من را تغییر دهید؟", hoursAgo(18)),
      message("c-2437", 2, "assistant", "برای تغییر سفارش با پشتیبان تماس بگیرید.", hoursAgo(17), {
        title: "پاسخ درخواست خارج از اختیار",
        version: 1,
      }),
      message("c-2437", 3, "system", "مکالمه بدون تأیید بسته شد.", hoursAgo(12)),
    ],
    closure: {
      result: "بسته — بدون تأیید",
      basis: "unconfirmed",
      reason: "پاسخی از مشتری دریافت نشد",
      closedAt: hoursAgo(12),
    },
  },
  {
    routeKey: "c-2481",
    conversationId: "گفت‌وگو ۲۴۸۱",
    topic: "shipping",
    summary: "مشتری دربارهٔ سایز مانتو و زمان ارسال پرسیده است.",
    relatedVariant: { productName: "مانتو الف", variantName: "مشکی، سایز ۳۸" },
    sampleOrderId: "سفارش نمونه ۱۲۴",
    missingInfo: ["نشانی دقیق ارسال مشخص نشده"],
    assistantActions: ["راهنمای سایزبندی بررسی شد"],
    suggestedAction: "بررسی زمان ارسال برای تهران",
    messages: [
      message("c-2481", 1, "customer", "برای مانتو مشکی سایز ۳۸ موجودی دارید؟", hoursAgo(3)),
      message("c-2481", 2, "assistant", "برای موجودی سایز ۳۸ هنوز پاسخ معتبری ندارم.", minutesAgo(175), {
        title: "دانشنامهٔ موجودی",
        version: 3,
      }),
      message("c-2481", 3, "customer", "ارسال به تهران چند روز طول می‌کشد؟", hoursAgo(2.5)),
      message("c-2481", 4, "system", "مکالمه به پشتیبانی ارجاع شد.", hoursAgo(2.5)),
    ],
  },
  {
    routeKey: "c-2482",
    conversationId: "گفت‌وگو ۲۴۸۲",
    topic: "other",
    summary: "مشتری درخواست گفت‌وگو با پشتیبان دارد.",
    missingInfo: [],
    assistantActions: ["درخواست مشتری برای پشتیبان ثبت شد"],
    messages: [
      message("c-2482", 1, "customer", "می‌خواهم با پشتیبان صحبت کنم.", hoursAgo(2)),
      message("c-2482", 2, "system", "درخواست مشتری به صف پشتیبانی رسید.", hoursAgo(2)),
    ],
  },
  {
    routeKey: "c-2483",
    conversationId: "گفت‌وگو ۲۴۸۳",
    topic: "size",
    summary: null,
    relatedVariant: { productName: "مانتو الف", variantName: "مشکی، سایز ۳۸" },
    sampleOrderId: "سفارش نمونه ۱۲۵",
    missingInfo: ["قد مشتری مشخص نشده"],
    assistantActions: ["ویژگی‌های گونه بررسی شد", "پرسش روشن‌کننده مطرح شد"],
    suggestedAction: "بررسی راهنمای انتخاب سایز",
    messages: [
      message("c-2483", 1, "customer", "برای مانتو الف سایز ۳۸ راهنمایی می‌خواهم.", hoursAgo(2)),
      message("c-2483", 2, "assistant", "برای انتخاب سایز، قدتان را می‌فرمایید؟", minutesAgo(118), {
        title: "راهنمای سایزبندی",
        version: 2,
      }),
      message("c-2483", 3, "customer", "قد را نمی‌دانم؛ می‌توانید کمک کنید؟", minutesAgo(112)),
      message("c-2483", 4, "assistant", "این پاسخ قالبی برای راهنمایی اولیه است.", minutesAgo(108), {
        title: "پاسخ قالبی پشتیبانی",
        version: 1,
        templated: true,
      }),
      message("c-2483", 5, "system", "پس از دو نوبت رفع ابهام، مکالمه ارجاع شد.", minutesAgo(105)),
    ],
  },
  {
    routeKey: "c-2479",
    conversationId: "گفت‌وگو ۲۴۷۹",
    topic: "product_details",
    summary: "مشتری رنگ کرم را می‌خواهد و پاسخ روشن دریافت نکرده است.",
    relatedVariant: { productName: "مانتو ب", variantName: "کرم، سایز M" },
    missingInfo: ["رنگ و سایز جایگزین مشخص نشده"],
    assistantActions: ["گزینه‌های رنگ محصول بررسی شد"],
    suggestedAction: "بررسی رنگ‌های تأییدشدهٔ محصول",
    messages: [
      message("c-2479", 1, "customer", "مانتو رنگ روشن دارید؟", hoursAgo(1.5)),
      message("c-2479", 2, "assistant", "رنگ‌های موجود را بررسی می‌کنم.", minutesAgo(80), {
        title: "کاتالوگ محصول",
        version: 4,
      }),
      message("c-2479", 3, "customer", "منظورم رنگ کرم بود، نه سفید.", minutesAgo(42)),
      message("c-2479", 4, "system", "ادمین مسئول گفت‌وگو شد.", minutesAgo(40)),
    ],
  },
  {
    routeKey: "c-2476",
    conversationId: "گفت‌وگو ۲۴۷۶",
    topic: "order",
    summary: "مشتری وضعیت سفارش نمونهٔ ۴۵۶ را می‌پرسد.",
    sampleOrderId: "456",
    missingInfo: [],
    assistantActions: ["پاسخ‌گویی خودکار متوقف بود"],
    suggestedAction: "بررسی وضعیت سفارش نمونه",
    messages: [
      message("c-2476", 1, "customer", "وضعیت سفارش ۴۵۶ را می‌فرمایید؟", hoursAgo(1)),
      message("c-2476", 2, "system", "مکالمه در زمان توقف پاسخ خودکار ارجاع شد.", minutesAgo(58)),
    ],
  },
  {
    routeKey: "c-2460",
    conversationId: "گفت‌وگو ۲۴۶۰",
    topic: "return_exchange",
    summary: "راهنمای تعویض سایز ارائه شد و مشتری حل‌شدن مشکل را تأیید کرد.",
    relatedVariant: { productName: "مانتو الف", variantName: "مشکی، سایز M" },
    sampleOrderId: "سفارش نمونه ۱۱۸",
    missingInfo: [],
    assistantActions: ["پشتیبان راهنمای تعویض را ارائه کرد"],
    messages: [
      message("c-2460", 1, "customer", "برای تعویض سایز راهنمایی می‌خواستم.", hoursAgo(8)),
      message("c-2460", 2, "support", "برای تعویض، راهنمای فروشگاه را دنبال کنید.", hoursAgo(7.5)),
      message("c-2460", 3, "customer", "ممنون، مشکلم حل شد.", minutesAgo(15)),
      message("c-2460", 4, "system", "مکالمه با تأیید مشتری بسته شد.", minutesAgo(15)),
    ],
    closure: {
      result: "حل‌شده",
      basis: "customer_confirmed",
      reason: "مشتری حل‌شدن مشکل را تأیید کرد",
      closedAt: minutesAgo(15),
    },
  },
  {
    routeKey: "c-2451",
    conversationId: "گفت‌وگو ۲۴۵۱",
    topic: "order",
    summary: "مشتری پس از پیگیری سفارش، پاسخ دیگری نداد.",
    sampleOrderId: "۱۲۳",
    missingInfo: [],
    assistantActions: ["ارجاع قبلی بررسی شد"],
    messages: [
      message("c-2451", 1, "customer", "پیگیری سفارش انجام شد.", hoursAgo(30)),
      message("c-2451", 2, "support", "سفارش نمونه در حال ارسال است.", hoursAgo(29)),
      message("c-2451", 3, "system", "مکالمه پس از ارجاع قبلی بازگشایی شد.", hoursAgo(25)),
      message("c-2451", 4, "customer", "فعلاً نیازی به پیگیری نیست.", hoursAgo(24)),
      message("c-2451", 5, "system", "مکالمه بدون تأیید بسته شد.", hoursAgo(24)),
    ],
    previousReferral: {
      referralId: "ارجاع ۷۶۰",
      result: "حل‌شده",
      closedAt: hoursAgo(30),
      messages: [
        message("c-2451-prev", 1, "support", "پیگیری سفارش انجام شد.", hoursAgo(30)),
        message("c-2451-prev", 2, "system", "ارجاع قبلی با نتیجهٔ حل‌شده بسته شد.", hoursAgo(30)),
      ],
    },
    closure: {
      result: "بسته — بدون تأیید",
      basis: "unconfirmed",
      reason: "پاسخ مشتری نیامد",
      reopenLabel: "continuation",
      closedAt: hoursAgo(24),
    },
  },
];
