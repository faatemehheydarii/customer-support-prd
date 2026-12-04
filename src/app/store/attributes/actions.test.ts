import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  AccessError: class extends Error {
    constructor(public status: 401 | 403) {
      super();
    }
  },
  revalidatePath: vi.fn(),
  requireStorePermission: vi.fn(),
  saveAttribute: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/server/auth/guards", () => ({
  AccessError: mocks.AccessError,
  requireStorePermission: mocks.requireStorePermission,
}));
vi.mock("@/server/store/catalog", () => ({ saveAttribute: mocks.saveAttribute }));

import { saveAttributeAction } from "./actions";

const input = { name: "جنس", values: ["پنبه", "کتان"], level: "product" as const, isActive: true };

describe("saveAttributeAction", () => {
  beforeEach(() => {
    mocks.revalidatePath.mockReset();
    mocks.requireStorePermission.mockReset().mockResolvedValue({ id: "manager-1" });
    mocks.saveAttribute.mockReset().mockResolvedValue({ ok: true, attributeId: "attribute-1" });
  });

  it("rechecks the product edit permission before writing", async () => {
    mocks.requireStorePermission.mockRejectedValue(new mocks.AccessError(403));

    await expect(saveAttributeAction(null, input)).resolves.toEqual({
      ok: false,
      error: "دسترسی شما به این بخش تغییر کرده است.",
    });
    expect(mocks.saveAttribute).not.toHaveBeenCalled();
  });

  it("rejects empty names and values before writing", async () => {
    await expect(saveAttributeAction(null, { ...input, name: " " })).resolves.toEqual({
      ok: false,
      error: "نام ویژگی را بنویسید.",
    });
    await expect(saveAttributeAction(null, { ...input, values: [] })).resolves.toEqual({
      ok: false,
      error: "دست‌کم یک مقدار مجاز بنویسید.",
    });
    expect(mocks.saveAttribute).not.toHaveBeenCalled();
  });

  it("saves the normalized catalog fields and refreshes the product editor", async () => {
    await expect(saveAttributeAction("attribute-1", { ...input, name: " جنس ", values: [" پنبه "] })).resolves.toEqual({
      ok: true,
      attributeId: "attribute-1",
    });

    expect(mocks.saveAttribute).toHaveBeenCalledWith(
      "attribute-1",
      "manager-1",
      { name: "جنس", values: ["پنبه"], level: "product", isActive: true },
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/store/attributes");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/store/products");
  });
});
