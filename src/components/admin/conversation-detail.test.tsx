import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { mockAdminConversationDetails, mockAdminQueue, type MockAdminConversationMessage } from "@/mocks/admin";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) =>
    createElement("a", { href, ...props }, children),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/app/admin/review-actions", () => ({ saveAssistantReview: vi.fn() }));
vi.mock("@/app/admin/conversation-actions", () => ({
  closeAdminConversation: vi.fn(),
  handBackToAssistant: vi.fn(),
  replyToConversation: vi.fn(),
  takeOverAdminConversation: vi.fn(),
}));

import { ConversationDetail } from "./conversation-detail";

function render(routeKey: string, historyLoadState?: "ready" | "error") {
  const conversation = mockAdminConversationDetails.find((item) => item.routeKey === routeKey);
  const queueItem = mockAdminQueue.find((item) => item.routeKey === routeKey);
  if (!conversation || !queueItem) throw new Error(`Missing fixture: ${routeKey}`);

  return renderToStaticMarkup(createElement(ConversationDetail, {
    conversation,
    queueItem,
    assistantPaused: false,
    historyLoadState,
  }));
}

describe("ConversationDetail", () => {
  it("shows the missing-summary wording, full history, and source/version labels", () => {
    const markup = render("c-2483");

    expect(markup).toContain("خلاصه ساخته نشد؛ تاریخچه کامل را ببینید.");
    expect(markup).toContain("منبع: راهنمای سایزبندی — نسخه ۲");
    expect(markup).toContain("پاسخ قالبی");
    expect(markup).toContain("آخرین درخواست مشتری");
    expect(markup).toContain("موضوع");
    expect(markup).toContain("فقط پیشنهاد است و کاری انجام نمی‌دهد.");
  });

  it("keeps a closed conversation read-only while showing its outcome and prior referral", () => {
    const markup = render("c-2451");

    expect(markup).toContain("نتیجهٔ مکالمه");
    expect(markup).toContain("بسته — بدون تأیید");
    expect(markup).toContain("این گفت‌وگو قبلاً یک بار بسته شده بود");
    expect(markup).not.toContain("تحویل می‌گیرم");
    expect(markup).not.toContain("واگذاری به دستیار");
  });

  it("shows bot-only history without referral fields and returns to the review list", () => {
    const conversation = mockAdminConversationDetails.find((item) => item.routeKey === "c-2442");
    const queueItem = mockAdminQueue.find((item) => item.routeKey === "c-2442");
    if (!conversation || !queueItem) throw new Error("Missing bot-only fixture");

    const markup = renderToStaticMarkup(createElement(ConversationDetail, {
      conversation: {
        ...conversation,
        messages: conversation.messages.map((message): MockAdminConversationMessage => message.sender === "assistant" ? {
          ...message,
          cards: [{ productId: "test", name: "محصول آزمون", price: null, imageUrl: null, line: { kind: "reason", text: "مطابق درخواست" } }],
          afterCards: "متن پس از کارت",
          review: { mark: "incorrect", correctAnswer: "اصلاح داخلی" },
        } : message),
      },
      queueItem,
      assistantPaused: false,
      returnHref: "/admin/bot-conversations",
    }));

    expect(markup).toContain('href="/admin/bot-conversations"');
    expect(markup).toContain("منبع: اطلاعات موجودی — نسخه ۳");
    expect(markup).toContain("محصول آزمون");
    expect(markup).toContain("متن پس از کارت");
    expect(markup).toContain("اصلاح داخلی");
    expect(markup).not.toContain("علت ارجاع");
    expect(markup).not.toContain("ارجاع ۷۵۴");
  });

  it("shows a retry state without rendering partial history", () => {
    const markup = render("c-2483", "error");

    expect(markup).toContain("تاریخچه بارگذاری نشد. دوباره تلاش کنید.");
    expect(markup).toContain("تلاش دوباره");
    expect(markup).not.toContain("برای انتخاب سایز");
  });
});
