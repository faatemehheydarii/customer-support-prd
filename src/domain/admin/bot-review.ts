import type {
  MockAdminBotResponseType,
  MockAdminConversationDetail,
  MockAdminConversationMessage,
  MockAdminQueueItem,
} from "@/mocks/admin";

export type BotReviewStatusFilter = "all" | "waiting" | "closed";
export type BotReviewDateFilter = "today" | "7days" | "30days" | "custom";

export type BotReviewFilters = {
  status: BotReviewStatusFilter;
  responseTypes: MockAdminBotResponseType[];
  dateRange: BotReviewDateFilter;
  fromDate: string;
  toDate: string;
};

export type BotReviewItem = {
  queueItem: MockAdminQueueItem;
  detail: MockAdminConversationDetail;
  latestMessage: MockAdminConversationMessage;
  latestMessageAt: string;
  assistantResponseCount: number;
  reviewedResponseCount: number;
  responseTypes: MockAdminBotResponseType[];
};

export const BOT_RESPONSE_TYPE_LABELS: Record<MockAdminBotResponseType, string> = {
  "no-answer": "نبود پاسخ",
  templated: "پاسخ قالبی",
  "unknown-stock": "موجودی نامشخص",
  "out-of-scope": "خارج از اختیار",
};

function isEligible(item: MockAdminQueueItem): boolean {
  return !item.hasHumanHistory &&
    (item.state === "S1" || item.state === "S2" || item.state === "S5" || item.state === "S6");
}

function compareMessages(a: MockAdminConversationMessage, b: MockAdminConversationMessage): number {
  return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
}

export function buildBotReviewItems(
  queueItems: MockAdminQueueItem[],
  details: MockAdminConversationDetail[],
): BotReviewItem[] {
  const detailsByRouteKey = new Map(details.map((detail) => [detail.routeKey, detail]));

  return queueItems.filter(isEligible).map((queueItem) => {
    const detail = detailsByRouteKey.get(queueItem.routeKey);
    if (!detail) throw new Error(`Missing conversation detail for ${queueItem.routeKey}`);

    const orderedMessages = detail.messages
      .filter((message) => message.sender !== "system")
      .sort(compareMessages);
    const latestMessage = orderedMessages.at(-1);
    if (!latestMessage) throw new Error(`Missing conversation messages for ${queueItem.routeKey}`);

    const assistantResponseCount = detail.messages.filter((message) => message.sender === "assistant").length;
    const responseTypes = detail.botResponseTypes ?? [];
    const reviewedResponseCount = detail.reviewedResponseCount ?? 0;
    if (reviewedResponseCount < 0 || reviewedResponseCount > assistantResponseCount) {
      throw new Error(`Invalid reviewed response count for ${queueItem.routeKey}`);
    }

    return {
      queueItem,
      detail,
      latestMessage,
      latestMessageAt: latestMessage.createdAt,
      assistantResponseCount,
      reviewedResponseCount,
      responseTypes,
    };
  });
}

function tehranDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  const year = value("year");
  const month = value("month");
  const day = value("day");
  if (!year || !month || !day) throw new Error("Unable to determine Tehran calendar date");
  return `${year}-${month}-${day}`;
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function matchesDateRange(item: BotReviewItem, filters: BotReviewFilters, now: Date): boolean {
  const messageTime = new Date(item.latestMessageAt).getTime();
  const nowTime = now.getTime();
  if (!Number.isFinite(messageTime)) throw new Error(`Invalid latest message time for ${item.queueItem.routeKey}`);

  if (filters.dateRange === "today") return tehranDateKey(new Date(messageTime)) === tehranDateKey(now);
  if (filters.dateRange === "7days" || filters.dateRange === "30days") {
    const days = filters.dateRange === "7days" ? 7 : 30;
    return messageTime <= nowTime && messageTime >= nowTime - days * 24 * 60 * 60 * 1000;
  }

  if (filters.fromDate && (!isCalendarDate(filters.fromDate) || tehranDateKey(new Date(messageTime)) < filters.fromDate)) {
    return false;
  }
  if (filters.toDate && (!isCalendarDate(filters.toDate) || tehranDateKey(new Date(messageTime)) > filters.toDate)) {
    return false;
  }
  return true;
}

export function filterBotReviewItems(
  items: BotReviewItem[],
  filters: BotReviewFilters,
  now: Date,
): BotReviewItem[] {
  return items
    .filter((item) => {
      if (filters.status === "waiting") return item.queueItem.state === "S2";
      if (filters.status === "closed") return item.queueItem.state === "S5" || item.queueItem.state === "S6";
      return true;
    })
    .filter((item) =>
      filters.responseTypes.length === 0 ||
      filters.responseTypes.some((type) => item.responseTypes.includes(type)),
    )
    .filter((item) => matchesDateRange(item, filters, now))
    .sort((a, b) => {
      const aTime = new Date(a.latestMessageAt).getTime();
      const bTime = new Date(b.latestMessageAt).getTime();
      const order = filters.status === "waiting" ? aTime - bTime : bTime - aTime;
      return order || a.queueItem.conversationId.localeCompare(b.queueItem.conversationId);
    });
}

export function sampleBotReviewItems(
  items: BotReviewItem[],
  random: () => number = Math.random,
): BotReviewItem[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled.slice(0, 10);
}
