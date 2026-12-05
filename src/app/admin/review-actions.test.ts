import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  message: vi.fn(),
  findReview: vi.fn(),
  createReview: vi.fn(),
  updateReview: vi.fn(),
  createEvent: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/server/auth/guards", () => ({
  AccessError: class extends Error {},
  requireAdmin: mocks.requireAdmin,
}));
vi.mock("@/server/db/client", () => ({
  db: {
    $transaction: (operation: (tx: unknown) => unknown) => operation({
      message: { findUnique: mocks.message },
      reviewMark: { findFirst: mocks.findReview, create: mocks.createReview, update: mocks.updateReview },
      event: { create: mocks.createEvent },
    }),
  },
}));

import { saveAssistantReview } from "./review-actions";

const input = {
  conversationId: "a236ad37-3d79-49ff-b67e-5d8ef6e023ad",
  messageId: "07fc717e-1087-460d-b7a7-f2bf40031c24",
  mark: "incorrect",
  correctAnswer: "اصلاح داخلی",
  location: "conversation_view",
};

describe("assistant review", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.requireAdmin.mockResolvedValue({ id: "admin" });
    mocks.message.mockResolvedValue({ id: input.messageId, conversation: { isTest: true } });
  });

  it("stores the correction privately and records an event without its text", async () => {
    await expect(saveAssistantReview(input)).resolves.toEqual({ ok: true });
    expect(mocks.message).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: input.messageId, conversationId: input.conversationId, sender: "assistant" },
    }));
    expect(mocks.createReview).toHaveBeenCalledWith({
      data: { messageId: input.messageId, userId: "admin", mark: input.mark, correctAnswer: input.correctAnswer, location: input.location },
    });
    expect(mocks.createEvent).toHaveBeenCalledWith({ data: expect.objectContaining({
      type: "EV-26",
      payload: { messageId: input.messageId, mark: input.mark, location: input.location, hasCorrection: true },
    }) });
  });

  it("does not create duplicate reviews or events when an identical save is retried", async () => {
    mocks.findReview.mockResolvedValue(input);
    await expect(saveAssistantReview(input)).resolves.toEqual({ ok: true });
    expect(mocks.createReview).not.toHaveBeenCalled();
    expect(mocks.updateReview).not.toHaveBeenCalled();
    expect(mocks.createEvent).not.toHaveBeenCalled();
  });

  it("rejects a message outside the selected conversation or a non-assistant message", async () => {
    mocks.message.mockResolvedValue(null);
    await expect(saveAssistantReview(input)).resolves.toMatchObject({ ok: false });
    expect(mocks.createReview).not.toHaveBeenCalled();
  });
});
