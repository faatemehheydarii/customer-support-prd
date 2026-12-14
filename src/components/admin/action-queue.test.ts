import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { mockAdminQueue } from "@/mocks/admin";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock("@/app/admin/conversation-actions", () => ({ takeOverAdminConversation: vi.fn() }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) =>
    createElement("a", { href, ...props }, children),
}));

import { ActionQueue } from "./action-queue";

describe("ActionQueue data states", () => {
  it.each(["loading", "error"] as const)("does not render an empty-queue message while %s", (loadState) => {
    const markup = renderToStaticMarkup(createElement(ActionQueue, {
      items: [],
      now: "2026-12-04T12:00:00.000Z",
      loadState,
    }));

    expect(markup).not.toContain("فعلاً درخواستی منتظر رسیدگی نیست.");
    if (loadState === "loading") {
      expect(markup).toContain("در حال بارگذاری صف");
    } else {
      expect(markup).toContain("صف بارگذاری نشد. دوباره تلاش کنید.");
    }
  });

  it("links an eligible queue message to its conversation and marks it unread", () => {
    const item = mockAdminQueue.find((row) => row.routeKey === "c-2482");
    if (!item) throw new Error("Missing queue fixture");
    const markup = renderToStaticMarkup(createElement(ActionQueue, {
      items: [item],
      now: "2026-12-04T12:00:00.000Z",
    }));

    expect(markup).toContain('href="/admin/conversations/c-2482"');
    expect(markup).toContain("پیام تازه");
    expect(markup).toContain(item.latestCustomerMessage);
  });
});
