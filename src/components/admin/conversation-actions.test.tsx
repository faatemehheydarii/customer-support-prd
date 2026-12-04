import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ConversationState, ReferralReason } from "@/contracts/enums";
import type { MockAdminAssignee } from "@/mocks/admin";

const mocks = vi.hoisted(() => ({ refresh: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("@/app/admin/conversation-actions", () => ({
  closeAdminConversation: vi.fn(),
  handBackToAssistant: vi.fn(),
  replyToConversation: vi.fn(),
  takeOverAdminConversation: vi.fn(),
}));

import { ConversationActions } from "./conversation-actions";

const owner: MockAdminAssignee = { id: "admin-1", name: "سارا رحیمی", isCurrentUser: true };
const otherAdmin: MockAdminAssignee = { id: "admin-2", name: "مریم احمدی", isCurrentUser: false };

function render(props: {
  state: ConversationState;
  assignee?: MockAdminAssignee;
  referralReason?: ReferralReason;
  assistantPaused?: boolean;
}) {
  return renderToStaticMarkup(createElement(ConversationActions, {
    conversationId: "conversation-1",
    state: props.state,
    assignee: props.assignee,
    referralReason: props.referralReason ?? "customer_request",
    assistantPaused: props.assistantPaused ?? false,
  }));
}

describe("ConversationActions", () => {
  it("offers takeover only for a queued conversation", () => {
    expect(render({ state: "S3" })).toContain("تحویل می‌گیرم");
    expect(render({ state: "S3" })).not.toContain("پاسخ به مشتری");
  });

  it("keeps another admin's conversation read-only", () => {
    const markup = render({ state: "S4", assignee: otherAdmin });

    expect(markup).toContain("این گفت‌وگو را مریم احمدی تحویل گرفته است.");
    expect(markup).not.toContain("پاسخ به مشتری");
    expect(markup).not.toContain("واگذاری به دستیار");
  });

  it("shows owner actions and disables hand-back when the assistant is paused", () => {
    const markup = render({ state: "S4", assignee: owner, assistantPaused: true });

    expect(markup).toContain("پاسخ به مشتری");
    expect(markup).toContain("بستن مکالمه…");
    expect(markup).toContain("واگذاری به دستیار");
    expect(markup).toContain("پاسخ خودکار متوقف است؛ نمی‌توان گفت‌وگو را به دستیار سپرد.");
    expect(markup).toMatch(/<button[^>]*disabled=""[^>]*>واگذاری به دستیار/);
  });

  it("does not offer closure without the missing reopened-label contract", () => {
    const markup = render({ state: "S4", assignee: owner, referralReason: "reopened" });

    expect(markup).toContain("بستن این مکالمهٔ بازگشایی‌شده");
    expect(markup).toMatch(/<button[^>]*disabled=""[^>]*>بستن مکالمه…/);
  });

  it("keeps closed conversations read-only", () => {
    const markup = render({ state: "S5", assignee: owner });

    expect(markup).not.toContain("<button");
    expect(markup).not.toContain("پاسخ به مشتری");
  });
});
