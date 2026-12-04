import { describe, expect, it } from "vitest";
import type { MockAdminQueueItem } from "@/mocks/admin";
import { filterActionQueue, type ActionQueueFilters } from "./action-queue";

const opened = (minute: number) => new Date(Date.UTC(2026, 0, 1, 0, minute)).toISOString();

function item(overrides: Partial<MockAdminQueueItem>): MockAdminQueueItem {
  return {
    routeKey: "c-1",
    conversationId: "گفت‌وگو ۱",
    referralId: "ارجاع ۱",
    state: "S3",
    referralReason: "customer_request",
    referralOpenedAt: opened(0),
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

const filters = (overrides: Partial<ActionQueueFilters> = {}): ActionQueueFilters => ({
  view: "all",
  assignee: "all",
  query: "",
  ...overrides,
});

describe("filterActionQueue", () => {
  it("shows only S3 and S4 by default, oldest open referral first", () => {
    const items = [
      item({ conversationId: "new", referralOpenedAt: opened(2) }),
      item({ conversationId: "closed", state: "S5", hasHumanHistory: true, closedAt: opened(3) }),
      item({ conversationId: "bot", state: "S2", referralOpenedAt: opened(1) }),
      item({ conversationId: "old", referralOpenedAt: opened(0) }),
    ];

    expect(filterActionQueue(items, filters()).map(({ conversationId }) => conversationId)).toEqual(["old", "new"]);
  });

  it("filters by status and assignee", () => {
    const items = [
      item({ conversationId: "unassigned-s3", state: "S3" }),
      item({
        conversationId: "mine-s4",
        state: "S4",
        assignee: { id: "mine", name: "ادمین", isCurrentUser: true },
      }),
      item({
        conversationId: "other-s4",
        state: "S4",
        assignee: { id: "other", name: "ادمین دیگر", isCurrentUser: false },
      }),
    ];

    expect(filterActionQueue(items, filters({ view: "needs-human", assignee: "unassigned" })).map((row) => row.conversationId)).toEqual(["unassigned-s3"]);
    expect(filterActionQueue(items, filters({ view: "in-progress", assignee: "mine" })).map((row) => row.conversationId)).toEqual(["mine-s4"]);
  });

  it("shows only closed human-history rows, newest closed first", () => {
    const items = [
      item({ conversationId: "old-close", state: "S5", hasHumanHistory: true, closedAt: opened(0) }),
      item({ conversationId: "bot-only", state: "S5", hasHumanHistory: false, closedAt: opened(4) }),
      item({ conversationId: "new-close", state: "S6", hasHumanHistory: true, closedAt: opened(3) }),
    ];

    expect(filterActionQueue(items, filters({ view: "closed" })).map((row) => row.conversationId)).toEqual(["new-close", "old-close"]);
  });

  it("normalizes Arabic/Persian letters and digits and searches within active filters", () => {
    const items = [
      item({ conversationId: "match", customerMessages: ["كيف ۱۲"], state: "S3" }),
      item({ conversationId: "closed", customerMessages: ["كيف ۱۲"], state: "S5", hasHumanHistory: true, closedAt: opened(3) }),
      item({ conversationId: "different", customerMessages: ["پیام دیگری"], state: "S3" }),
    ];

    expect(filterActionQueue(items, filters({ view: "needs-human", query: "کیف 12" })).map((row) => row.conversationId)).toEqual(["match"]);
    expect(filterActionQueue(items, filters({ view: "closed", query: "کیف 12" })).map((row) => row.conversationId)).toEqual(["closed"]);
  });

  it("searches referral identifiers and ignores queries shorter than two characters", () => {
    const items = [
      item({ referralId: "ارجاع ۱۲۳" }),
      item({ conversationId: "other", referralId: "ارجاع ۴۵۶", referralOpenedAt: opened(1) }),
    ];

    expect(filterActionQueue(items, filters({ query: "123" })).map((row) => row.referralId)).toEqual(["ارجاع ۱۲۳"]);
    expect(filterActionQueue(items, filters({ query: "ا" }))).toHaveLength(2);
  });
});
