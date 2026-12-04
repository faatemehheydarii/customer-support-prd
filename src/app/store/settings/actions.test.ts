import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  AccessError: class extends Error {
    constructor(public status: 401 | 403) {
      super();
    }
  },
  getSettings: vi.fn(),
  revalidatePath: vi.fn(),
  requireStorePermission: vi.fn(),
  updateSettings: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/server/auth/guards", () => ({
  AccessError: mocks.AccessError,
  requireStorePermission: mocks.requireStorePermission,
}));
vi.mock("@/server/store/settings", () => ({
  getSettings: mocks.getSettings,
  updateSettings: mocks.updateSettings,
}));

import { saveStoreSettingAction } from "./actions";

describe("saveStoreSettingAction", () => {
  beforeEach(() => {
    mocks.getSettings.mockReset().mockResolvedValue({ rowVersion: 2 });
    mocks.revalidatePath.mockReset();
    mocks.requireStorePermission.mockReset().mockResolvedValue({ id: "store-user-1", storeRole: "manager" });
    mocks.updateSettings.mockReset().mockResolvedValue({ ok: true });
  });

  it("checks the settings permission before writing", async () => {
    mocks.requireStorePermission.mockRejectedValue(new mocks.AccessError(403));

    await expect(saveStoreSettingAction({ section: "threshold", freshnessThresholdMinutes: 30 }, 1)).resolves.toEqual({
      ok: false,
      error: "دسترسی شما به این بخش تغییر کرده است.",
    });
    expect(mocks.updateSettings).not.toHaveBeenCalled();
  });

  it("rejects an out-of-range threshold before updating", async () => {
    await expect(saveStoreSettingAction({ section: "threshold", freshnessThresholdMinutes: 10 }, 1)).resolves.toEqual({
      ok: false,
      error: "آستانه باید بین ۱۵ تا ۶۰ دقیقه باشد.",
    });
    expect(mocks.updateSettings).not.toHaveBeenCalled();
  });

  it("rejects an empty fallback contact instead of clearing the saved route", async () => {
    await expect(saveStoreSettingAction({ section: "contact", altContactText: "  " }, 1)).resolves.toEqual({
      ok: false,
      error: "مسیر تماس جایگزین را بنویسید.",
    });
    expect(mocks.updateSettings).not.toHaveBeenCalled();
  });

  it("persists a validated patch using the opened row version and returns the fresh version", async () => {
    await expect(saveStoreSettingAction({ section: "threshold", freshnessThresholdMinutes: 30 }, 1)).resolves.toEqual({
      ok: true,
      rowVersion: 2,
    });
    expect(mocks.updateSettings).toHaveBeenCalledWith("store-user-1", { freshnessThresholdMinutes: 30 }, 1);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/store");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/store/settings");
  });

  it("preserves a concurrent-edit failure from the settings service", async () => {
    mocks.updateSettings.mockResolvedValue({ ok: false, error: "ویرایش هم‌زمان: تنظیمات را کس دیگری تغییر داده است." });

    await expect(saveStoreSettingAction({ section: "threshold", freshnessThresholdMinutes: 30 }, 1)).resolves.toEqual({
      ok: false,
      error: "ویرایش هم‌زمان: تنظیمات را کس دیگری تغییر داده است.",
    });
    expect(mocks.getSettings).not.toHaveBeenCalled();
  });
});
