import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  changePassword: vi.fn(),
  requireAdmin: vi.fn(),
  updateUser: vi.fn(),
}));

vi.mock("next/headers", () => ({ headers: vi.fn(async () => new Headers()) }));
vi.mock("@/server/auth/auth", () => ({
  auth: { api: { changePassword: mocks.changePassword } },
}));
vi.mock("@/server/auth/guards", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("@/server/db/client", () => ({
  db: { user: { update: mocks.updateUser } },
}));

import { changeAdminPassword } from "./actions";

describe("changeAdminPassword", () => {
  beforeEach(() => {
    mocks.changePassword.mockReset();
    mocks.requireAdmin.mockReset().mockResolvedValue({ id: "admin-1" });
    mocks.updateUser.mockReset();
  });

  it("rejects a short password and a mismatched confirmation before calling auth", async () => {
    const result = await changeAdminPassword({
      currentPassword: "current",
      newPassword: "short",
      confirmPassword: "different",
    });

    expect(result).toEqual({
      ok: false,
      fieldErrors: {
        newPassword: "رمز تازه دست‌کم ۸ نویسه باشد.",
        confirmPassword: "تکرار رمز با رمز تازه یکی نیست.",
      },
    });
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
    expect(mocks.changePassword).not.toHaveBeenCalled();
  });

  it("returns an explicit error for malformed form input", async () => {
    await expect(changeAdminPassword(null)).resolves.toEqual({
      ok: false,
      formError: "اطلاعات فرم معتبر نیست.",
    });
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  });

  it("maps a failed current-password check and keeps the temporary flag", async () => {
    mocks.changePassword.mockResolvedValue(new Response(null, { status: 400 }));

    const result = await changeAdminPassword({
      currentPassword: "wrong",
      newPassword: "valid-password",
      confirmPassword: "valid-password",
    });

    expect(result).toEqual({
      ok: false,
      fieldErrors: { currentPassword: "رمز فعلی درست نیست." },
    });
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("clears the temporary-password flag only after Better Auth succeeds", async () => {
    mocks.changePassword.mockResolvedValue(new Response(null, { status: 200 }));

    await expect(changeAdminPassword({
      currentPassword: "current",
      newPassword: "valid-password",
      confirmPassword: "valid-password",
    })).resolves.toEqual({ ok: true });

    expect(mocks.updateUser).toHaveBeenCalledWith({
      where: { id: "admin-1" },
      data: { mustChangePassword: false },
    });
  });

  it("returns an explicit failure for an unexpected auth response", async () => {
    mocks.changePassword.mockResolvedValue(new Response(null, { status: 500 }));

    await expect(changeAdminPassword({
      currentPassword: "current",
      newPassword: "valid-password",
      confirmPassword: "valid-password",
    })).resolves.toEqual({
      ok: false,
      formError: "تغییر رمز انجام نشد. دوباره تلاش کنید.",
    });
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
});
