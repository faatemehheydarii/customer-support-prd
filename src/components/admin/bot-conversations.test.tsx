import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { buildBotReviewItems } from "@/domain/admin/bot-review";
import { mockAdminConversationDetails, mockAdminQueue, mockQueueNow } from "@/mocks/admin";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) =>
    createElement("a", { href, ...props }, children),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

import { BotConversations } from "./bot-conversations";

function render(items = buildBotReviewItems(mockAdminQueue, mockAdminConversationDetails), loadState?: "loading" | "error") {
  return renderToStaticMarkup(createElement(BotConversations, {
    items,
    now: mockQueueNow,
    loadState,
  }));
}

describe("BotConversations", () => {
  it("renders the SCR-12 controls, review counts, response types, and detail links", () => {
    const markup = render();

    expect(markup).toContain("گفت‌وگوهای دستیار");
    expect(markup).toContain("۱۰ گفت‌وگوی تصادفی برای بازبینی");
    expect(markup).toContain("منتظر مشتری");
    expect(markup).toContain("بازبینی");
    expect(markup).toContain("نوع پاسخ");
    expect(markup).toContain("پاسخ قالبی");
    expect(markup).toContain('href="/admin/conversations/c-2442?returnTo=%2Fadmin%2Fbot-conversations"');
  });

  it("shows the required empty state without treating an error as an empty result", () => {
    expect(render([])).toContain("گفت‌وگویی با این فیلتر نیست.");

    const errorMarkup = render([], "error");
    expect(errorMarkup).toContain("فهرست بارگذاری نشد. دوباره تلاش کنید.");
    expect(errorMarkup).not.toContain("گفت‌وگویی با این فیلتر نیست.");
  });
});
