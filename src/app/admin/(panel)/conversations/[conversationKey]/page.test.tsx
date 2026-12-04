import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
  requireAdminPage: vi.fn(async () => ({ id: "admin-test" })),
}));

vi.mock("next/navigation", () => ({ notFound: mocks.notFound }));
vi.mock("@/app/admin/access", () => ({ requireAdminPage: mocks.requireAdminPage }));

import AdminConversationPage from "./page";

describe("AdminConversationPage", () => {
  beforeEach(() => {
    mocks.notFound.mockClear();
    mocks.requireAdminPage.mockClear();
  });

  it("resolves the selected fixture and retains query parameters for safe return", async () => {
    const page = await AdminConversationPage({
      params: Promise.resolve({ conversationKey: "c-2483" }),
      searchParams: Promise.resolve({ view: "closed", tag: ["one", "two"] }),
    });

    expect(mocks.requireAdminPage).toHaveBeenCalledWith(
      "/admin/conversations/c-2483?view=closed&tag=one&tag=two",
    );
    expect(mocks.notFound).not.toHaveBeenCalled();
    expect(page).toBeTruthy();
  });

  it("returns bot review conversations to the review list", async () => {
    const page = await AdminConversationPage({
      params: Promise.resolve({ conversationKey: "c-2442" }),
      searchParams: Promise.resolve({ returnTo: "/admin/bot-conversations" }),
    });

    expect(page).toBeTruthy();
    expect(page).toMatchObject({ props: { returnHref: "/admin/bot-conversations" } });
  });

  it("returns not-found for an unknown fixture key", async () => {
    await expect(AdminConversationPage({
      params: Promise.resolve({ conversationKey: "missing" }),
      searchParams: Promise.resolve({}),
    })).rejects.toThrow("NOT_FOUND");
    expect(mocks.requireAdminPage).toHaveBeenCalledWith("/admin/conversations/missing");
  });
});
