import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  class MockAccessError extends Error {
    constructor(public status: 401 | 403) {
      super(status === 401 ? "unauthorized" : "forbidden");
    }
  }
  return {
    AccessError: MockAccessError,
    requireAdmin: vi.fn(),
    redirect: vi.fn((path: string) => {
      throw new Error(`REDIRECT:${path}`);
    }),
  };
});

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/server/auth/guards", () => ({
  AccessError: mocks.AccessError,
  requireAdmin: mocks.requireAdmin,
}));

import { requireAdminPage } from "./access";

describe("requireAdminPage", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset();
    mocks.redirect.mockClear();
  });

  it("redirects unauthenticated users to login with a safe return path", async () => {
    mocks.requireAdmin.mockRejectedValue(new mocks.AccessError(401));

    await expect(requireAdminPage("/admin/conversations/c-1?view=closed")).rejects.toThrow(
      "REDIRECT:/admin/login?next=%2Fadmin%2Fconversations%2Fc-1%3Fview%3Dclosed",
    );
  });

  it("denies authenticated users without the support-admin role", async () => {
    mocks.requireAdmin.mockRejectedValue(new mocks.AccessError(403));

    await expect(requireAdminPage("/admin")).rejects.toThrow("REDIRECT:/admin/access-denied");
  });

  it("forces a temporary-password account to change its password before panel access", async () => {
    mocks.requireAdmin.mockResolvedValue({ id: "admin-1", mustChangePassword: true });

    await expect(requireAdminPage("/admin/conversations/c-1")).rejects.toThrow(
      "REDIRECT:/admin/change-password?next=%2Fadmin%2Fconversations%2Fc-1",
    );
    expect(mocks.redirect).toHaveBeenCalledOnce();
  });

  it("allows the temporary-password account to open only the change-password route", async () => {
    const admin = { id: "admin-1", mustChangePassword: true };
    mocks.requireAdmin.mockResolvedValue(admin);

    await expect(requireAdminPage("/admin/change-password", true)).resolves.toBe(admin);
  });
});
