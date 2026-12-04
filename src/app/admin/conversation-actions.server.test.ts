import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  takeOver: vi.fn(),
  reply: vi.fn(),
  handBack: vi.fn(),
  closeConversation: vi.fn(),
  revalidatePath: vi.fn(),
  findSettings: vi.fn(),
  findReferral: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/server/auth/guards", () => ({
  AccessError: class extends Error {
    status: 401 | 403;
    constructor(status: 401 | 403) {
      super();
      this.status = status;
    }
  },
  requireAdmin: mocks.requireAdmin,
}));
vi.mock("@/server/db/client", () => ({
  db: {
    storeSettings: { findUnique: mocks.findSettings },
    referral: { findFirst: mocks.findReferral },
  },
}));
vi.mock("@/server/admin/conversations", () => ({
  takeOver: mocks.takeOver,
  reply: mocks.reply,
  handBack: mocks.handBack,
  closeConversation: mocks.closeConversation,
}));

import {
  closeAdminConversation,
  handBackToAssistant,
  replyToConversation,
  takeOverAdminConversation,
} from "./conversation-actions";

describe("admin conversation server actions", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset().mockResolvedValue({ id: "admin-1" });
    mocks.takeOver.mockReset().mockResolvedValue({ ok: true });
    mocks.reply.mockReset().mockResolvedValue({ ok: true });
    mocks.handBack.mockReset().mockResolvedValue({ ok: true });
    mocks.closeConversation.mockReset().mockResolvedValue({ ok: true });
    mocks.revalidatePath.mockReset();
    mocks.findSettings.mockReset().mockResolvedValue({ assistantPaused: false });
    mocks.findReferral.mockReset().mockResolvedValue({ reason: "customer_request" });
  });

  it("authorizes takeover, persists it, and refreshes the queue and detail", async () => {
    await expect(takeOverAdminConversation("conversation-1")).resolves.toEqual({
      ok: true,
      message: "این گفت‌وگو حالا با شماست.",
    });

    expect(mocks.requireAdmin).toHaveBeenCalledOnce();
    expect(mocks.takeOver).toHaveBeenCalledWith("conversation-1", "admin-1");
    expect(mocks.revalidatePath).toHaveBeenNthCalledWith(1, "/admin");
    expect(mocks.revalidatePath).toHaveBeenNthCalledWith(2, "/admin/conversations/conversation-1");
  });

  it("rejects empty or oversized replies without writing a message", async () => {
    await expect(replyToConversation("conversation-1", "  ")).resolves.toEqual({
      ok: false,
      error: "متن پاسخ باید بین ۱ تا ۲۰۰۰ نویسه باشد.",
    });
    await expect(replyToConversation("conversation-1", "x".repeat(2001))).resolves.toEqual({
      ok: false,
      error: "متن پاسخ باید بین ۱ تا ۲۰۰۰ نویسه باشد.",
    });
    expect(mocks.reply).not.toHaveBeenCalled();
  });

  it("persists unconfirmed closure using the selected reason", async () => {
    await expect(closeAdminConversation({
      conversationId: "conversation-1",
      resolution: "unconfirmed",
      reason: "no_reply",
      note: "",
    })).resolves.toEqual({ ok: true });

    expect(mocks.closeConversation).toHaveBeenCalledWith(
      "conversation-1",
      "admin-1",
      false,
      "پاسخ مشتری نیامد",
    );
  });

  it("requires a note for the other close reason and blocks reopened close without structured support", async () => {
    await expect(closeAdminConversation({
      conversationId: "conversation-1",
      resolution: "unconfirmed",
      reason: "other",
      note: "",
    })).resolves.toEqual({ ok: false, error: "برای دلیل «دیگر» یادداشت الزامی است." });
    expect(mocks.closeConversation).not.toHaveBeenCalled();

    mocks.findReferral.mockResolvedValue({ reason: "reopened" });
    await expect(closeAdminConversation({
      conversationId: "conversation-1",
      resolution: "resolved",
      note: "پیگیری انجام شد",
    })).resolves.toEqual({
      ok: false,
      error: "بستن مکالمهٔ بازگشایی‌شده نیاز به ثبت برچسب نتیجه دارد.",
    });
    expect(mocks.closeConversation).not.toHaveBeenCalled();
  });

  it("does not hand back while the assistant is paused", async () => {
    mocks.findSettings.mockResolvedValue({ assistantPaused: true });

    await expect(handBackToAssistant("conversation-1")).resolves.toEqual({
      ok: false,
      error: "پاسخ خودکار متوقف است؛ نمی‌توان گفت‌وگو را به دستیار سپرد.",
    });
    expect(mocks.handBack).not.toHaveBeenCalled();
  });
});
