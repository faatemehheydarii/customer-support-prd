import type { ConversationState, ReferralReason } from "@/contracts/enums";

export type MockAdminAssignee = {
  id: string;
  name: string;
  isCurrentUser: boolean;
};

export type MockAdminQueueItem = {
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

export const mockQueueNow = "2026-12-04T11:30:00+03:30";
const mockQueueTimestamp = new Date(mockQueueNow).getTime();
const minutesAgo = (minutes: number) => new Date(mockQueueTimestamp - minutes * 60_000).toISOString();
const hoursAgo = (hours: number) => minutesAgo(hours * 60);

const currentAdmin: MockAdminAssignee = { id: "admin-sara", name: "سارا رحیمی", isCurrentUser: true };
const otherAdmin: MockAdminAssignee = { id: "admin-maryam", name: "مریم احمدی", isCurrentUser: false };

export const mockAdminQueue: MockAdminQueueItem[] = [
  {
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
    sampleOrderIds: ["456"],
    assignee: otherAdmin,
    unread: false,
    hasHumanHistory: true,
  },
  {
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
];
