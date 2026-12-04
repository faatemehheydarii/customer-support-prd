import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockAdminQueue } from "@/mocks/admin";

const mocks = vi.hoisted(() => ({
  requireAdminPage: vi.fn(),
  listQueue: vi.fn(),
}));

vi.mock("@/app/admin/access", () => ({ requireAdminPage: mocks.requireAdminPage }));
vi.mock("@/server/admin/conversations", () => ({ listQueue: mocks.listQueue }));

import AdminQueuePage from "./page";

describe("AdminQueuePage", () => {
  beforeEach(() => {
    mocks.requireAdminPage.mockReset().mockResolvedValue({ id: "admin-test" });
    mocks.listQueue.mockReset().mockResolvedValue(mockAdminQueue);
  });

  it("loads real queue rows only after the admin guard", async () => {
    const page = await AdminQueuePage();

    expect(mocks.requireAdminPage).toHaveBeenCalledWith("/admin");
    expect(mocks.listQueue).toHaveBeenCalledWith("admin-test");
    expect(page.props.items).toEqual(mockAdminQueue);
    expect(page.props.loadState).toBe("ready");
  });

  it("exposes queue load failure instead of presenting an empty queue", async () => {
    mocks.listQueue.mockRejectedValue(new Error("db unavailable"));
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const page = await AdminQueuePage();

    expect(page.props.items).toEqual([]);
    expect(page.props.loadState).toBe("error");
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });
});
