import { describe, expect, it } from "vitest";
import type {
  MockAdminConversationDetail,
  MockAdminQueueItem,
} from "@/mocks/admin";
import {
  buildBotReviewItems,
  filterBotReviewItems,
  sampleBotReviewItems,
  type BotReviewFilters,
  type BotReviewItem,
} from "./bot-review";

const now = new Date("2026-12-04T11:30:00+03:30");

function queueItem(overrides: Partial<MockAdminQueueItem> = {}): MockAdminQueueItem {
  return {
    routeKey: "c-1",
    conversationId: "گفت‌وگو ۱",
    referralId: "ارجاع ۱",
    state: "S1",
    referralReason: "no_valid_answer",
    referralOpenedAt: "2026-12-04T08:00:00+03:30",
    latestCustomerMessage: "پیام مشتری",
    customerMessages: ["پیام مشتری"],
    productNames: [],
    variantNames: [],
    sampleOrderIds: [],
    unread: false,
    hasHumanHistory: false,
    ...overrides,
  };
}

function detail(
  routeKey: string,
  createdAt: string,
  botResponseTypes: MockAdminConversationDetail["botResponseTypes"] = [],
): MockAdminConversationDetail {
  return {
    routeKey,
    conversationId: `گفت‌وگو ${routeKey}`,
    summary: null,
    missingInfo: [],
    assistantActions: [],
    botResponseTypes,
    messages: [
      { id: `${routeKey}-1`, sender: "customer", body: "پیام مشتری", createdAt },
      {
        id: `${routeKey}-2`,
        sender: "assistant",
        body: "پاسخ دستیار",
        createdAt: new Date(new Date(createdAt).getTime() + 60_000).toISOString(),
      },
    ],
  };
}

function filters(overrides: Partial<BotReviewFilters> = {}): BotReviewFilters {
  return {
    status: "all",
    responseTypes: [],
    dateRange: "30days",
    fromDate: "",
    toDate: "",
    ...overrides,
  };
}

function botItem(
  routeKey: string,
  state: MockAdminQueueItem["state"],
  createdAt: string,
  hasHumanHistory = false,
  responseTypes: MockAdminConversationDetail["botResponseTypes"] = [],
): BotReviewItem {
  const item = queueItem({
    routeKey,
    conversationId: `گفت‌وگو ${routeKey}`,
    state,
    hasHumanHistory,
  });
  return buildBotReviewItems([item], [detail(routeKey, createdAt, responseTypes)])[0];
}

describe("bot review conversations", () => {
  it("includes only eligible states without human history and requires matching details", () => {
    const eligible = ["S1", "S2", "S5", "S6"] as const;
    const queue = [
      ...eligible.map((state, index) => queueItem({ routeKey: `c-${index}`, state })),
      queueItem({ routeKey: "human", state: "S5", hasHumanHistory: true }),
      queueItem({ routeKey: "active", state: "S3" }),
    ];
    const details = queue.map((item) => detail(item.routeKey, "2026-12-04T10:00:00+03:30"));

    expect(buildBotReviewItems(queue, details).map((item) => item.queueItem.state)).toEqual(eligible);
    expect(() => buildBotReviewItems([queue[0]], [])).toThrow("Missing conversation detail");
  });

  it("filters by status and response types, with waiting conversations ordered by longest wait", () => {
    const items = [
      botItem("new", "S2", "2026-12-04T10:00:00+03:30", false, ["templated"]),
      botItem("old", "S2", "2026-12-04T08:00:00+03:30", false, ["templated"]),
      botItem("closed", "S5", "2026-12-04T09:00:00+03:30", false, ["unknown-stock"]),
    ];

    expect(filterBotReviewItems(items, filters({ status: "waiting" }), now).map((item) => item.queueItem.routeKey))
      .toEqual(["old", "new"]);
    expect(filterBotReviewItems(items, filters(), now).map((item) => item.queueItem.routeKey))
      .toEqual(["new", "closed", "old"]);
    expect(filterBotReviewItems(items, filters({ responseTypes: ["unknown-stock"] }), now).map((item) => item.queueItem.routeKey))
      .toEqual(["closed"]);
  });

  it("matches Tehran calendar dates for today and custom ranges", () => {
    const today = botItem("today", "S1", "2026-12-04T00:00:00+03:30");
    const yesterday = botItem("yesterday", "S1", "2026-12-03T23:57:00+03:30");

    expect(filterBotReviewItems([today, yesterday], filters({ dateRange: "today" }), now).map((item) => item.queueItem.routeKey))
      .toEqual(["today"]);
    expect(filterBotReviewItems(
      [today, yesterday],
      filters({ dateRange: "custom", fromDate: "2026-12-03", toDate: "2026-12-03" }),
      now,
    ).map((item) => item.queueItem.routeKey)).toEqual(["yesterday"]);
  });

  it("limits the seven- and thirty-day presets by elapsed time", () => {
    const withinSevenDays = botItem(
      "within-seven",
      "S1",
      new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    );
    const outsideSevenDays = botItem(
      "outside-seven",
      "S1",
      new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    );
    const withinThirtyDays = botItem(
      "within-thirty",
      "S1",
      new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000).toISOString(),
    );
    const outsideThirtyDays = botItem(
      "outside-thirty",
      "S1",
      new Date(now.getTime() - 31 * 24 * 60 * 60 * 1000).toISOString(),
    );

    expect(filterBotReviewItems(
      [withinSevenDays, outsideSevenDays],
      filters({ dateRange: "7days" }),
      now,
    ).map((item) => item.queueItem.routeKey)).toEqual(["within-seven"]);
    expect(filterBotReviewItems(
      [withinThirtyDays, outsideThirtyDays],
      filters({ dateRange: "30days" }),
      now,
    ).map((item) => item.queueItem.routeKey)).toEqual(["within-thirty"]);
  });

  it("selects no more than ten records without replacement and returns all when fewer exist", () => {
    const items = Array.from({ length: 14 }, (_, index) =>
      botItem(`c-${index}`, "S1", "2026-12-04T10:00:00+03:30"),
    );
    const sample = sampleBotReviewItems(items, () => 0.25);

    expect(sample).toHaveLength(10);
    expect(new Set(sample.map((item) => item.queueItem.routeKey)).size).toBe(10);
    expect(sampleBotReviewItems(items.slice(0, 3), () => 0.5)).toHaveLength(3);
  });
});
