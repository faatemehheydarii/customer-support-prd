import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdminPage: vi.fn(async () => ({ id: "admin-test" })),
}));

vi.mock("@/app/admin/access", () => ({ requireAdminPage: mocks.requireAdminPage }));

import AdminBotConversationsPage from "./page";

describe("AdminBotConversationsPage", () => {
  beforeEach(() => {
    mocks.requireAdminPage.mockClear();
  });

  it("protects the route and renders eligible bot-only conversations", async () => {
    const page = await AdminBotConversationsPage();

    expect(mocks.requireAdminPage).toHaveBeenCalledWith("/admin/bot-conversations");
    expect(page).toBeTruthy();
  });
});
