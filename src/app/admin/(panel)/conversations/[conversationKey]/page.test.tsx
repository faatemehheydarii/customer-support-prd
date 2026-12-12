import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
  requireAdminPage: vi.fn(async () => ({ id: "admin-test" })),
  conversationDetail: vi.fn(),
  assistantPaused: vi.fn(),
  botConversations: vi.fn(),
  listQueue: vi.fn(),
  findSettings: vi.fn(),
}));

vi.mock("next/navigation", () => ({ notFound: mocks.notFound }));
vi.mock("@/app/admin/access", () => ({ requireAdminPage: mocks.requireAdminPage }));
vi.mock("@/server/admin/conversations", () => ({
  conversationDetail: mocks.conversationDetail,
  assistantPaused: mocks.assistantPaused,
  botConversations: mocks.botConversations,
  listQueue: mocks.listQueue,
}));
vi.mock("@/server/db/client", () => ({
  db: { storeSettings: { findUnique: mocks.findSettings } },
}));

import { mockAdminConversationDetails, mockAdminQueue } from "@/mocks/admin";
import AdminConversationPage from "./page";

describe("AdminConversationPage", () => {
  beforeEach(() => {
    mocks.notFound.mockClear();
    mocks.requireAdminPage.mockClear();
    mocks.conversationDetail.mockReset().mockResolvedValue(
      mockAdminConversationDetails.find((item) => item.routeKey === "c-2483"),
    );
    mocks.listQueue.mockReset().mockResolvedValue(mockAdminQueue);
    mocks.assistantPaused.mockReset().mockResolvedValue(true);
    mocks.botConversations.mockReset();
    mocks.findSettings.mockReset().mockResolvedValue({ assistantPaused: false });
  });

  it("resolves the selected fixture and retains query parameters for safe return", async () => {
    const page = await AdminConversationPage({
      params: Promise.resolve({ conversationKey: "c-2483" }),
      searchParams: Promise.resolve({ view: "closed", tag: ["one", "two"] }),
    });

    expect(mocks.requireAdminPage).toHaveBeenCalledWith(
      "/admin/conversations/c-2483?view=closed&tag=one&tag=two",
    );
    expect(mocks.conversationDetail).toHaveBeenCalledWith("c-2483", "admin-test");
    expect(mocks.listQueue).toHaveBeenCalledWith("admin-test");
    expect(mocks.findSettings).toHaveBeenCalledWith({
      where: { id: 1 },
      select: { assistantPaused: true },
    });
    expect(mocks.notFound).not.toHaveBeenCalled();
    expect(page).toBeTruthy();
  });

  it("returns bot review conversations to the review list", async () => {
    const routeKey = "real-bot-conversation-id";
    const conversation = { ...mockAdminConversationDetails[0], routeKey };
    const queueItem = { ...mockAdminQueue[0], routeKey };
    mocks.botConversations.mockResolvedValue({ details: [conversation], queueItems: [queueItem] });
    const page = await AdminConversationPage({
      params: Promise.resolve({ conversationKey: routeKey }),
      searchParams: Promise.resolve({ returnTo: "/admin/bot-conversations" }),
    });

    expect(page).toBeTruthy();
    expect(page).toMatchObject({
      props: {
        returnHref: "/admin/bot-conversations",
        assistantPaused: true,
        conversation,
        queueItem,
      },
    });
    expect(mocks.conversationDetail).not.toHaveBeenCalled();
    expect(mocks.botConversations).toHaveBeenCalledWith("admin-test", routeKey);
    expect(mocks.listQueue).not.toHaveBeenCalled();
    expect(mocks.findSettings).not.toHaveBeenCalled();
  });

  it("returns not-found for an unknown fixture key", async () => {
    mocks.conversationDetail.mockResolvedValue(null);
    await expect(AdminConversationPage({
      params: Promise.resolve({ conversationKey: "missing" }),
      searchParams: Promise.resolve({}),
    })).rejects.toThrow("NOT_FOUND");
    expect(mocks.requireAdminPage).toHaveBeenCalledWith("/admin/conversations/missing");
    expect(mocks.listQueue).not.toHaveBeenCalled();
  });
});
