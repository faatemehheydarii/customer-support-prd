import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireStorePermission: vi.fn(),
  saveProduct: vi.fn(),
  saveVariant: vi.fn(),
  productDetail: vi.fn(),
  revalidatePath: vi.fn(),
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
  requireStorePermission: mocks.requireStorePermission,
}));
vi.mock("@/server/store/catalog", () => ({
  saveProduct: mocks.saveProduct,
  saveVariant: mocks.saveVariant,
  productDetail: mocks.productDetail,
}));

import { AccessError } from "@/server/auth/guards";
import { saveProductAction, saveVariantAction } from "./actions";

describe("store product actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireStorePermission.mockResolvedValue({ id: "staff-1", storeRole: "manager", permissions: [] });
    mocks.saveProduct.mockResolvedValue({ ok: true, productId: "product-1", versionNo: 1 });
    mocks.saveVariant.mockResolvedValue({ ok: true, variantId: "variant-1" });
    mocks.productDetail.mockResolvedValue({ variants: [{ id: "variant-1" }] });
  });

  it("rejects invalid product input before writing", async () => {
    await expect(saveProductAction(null, {
      name: " ",
      attributes: {},
      price: null,
      discount: null,
      isActive: false,
    }, true, null)).resolves.toEqual({ ok: false, error: "نام محصول را بنویسید." });
    expect(mocks.saveProduct).not.toHaveBeenCalled();
  });

  it("rechecks the edit permission before writing", async () => {
    mocks.requireStorePermission.mockRejectedValue(new AccessError(403));

    await expect(saveProductAction(null, {
      name: "مانتو",
      attributes: {},
      price: null,
      discount: null,
      isActive: false,
    }, true, null)).resolves.toEqual({ ok: false, error: "دسترسی شما به این بخش تغییر کرده است." });
    expect(mocks.saveProduct).not.toHaveBeenCalled();
  });

  it("rejects a variant id that does not belong to the requested product", async () => {
    mocks.productDetail.mockResolvedValue({ variants: [{ id: "another-variant" }] });

    await expect(saveVariantAction("product-1", "variant-1", {
      color: "سرمه‌ای",
      size: "M",
      isActive: false,
    })).resolves.toEqual({ ok: false, error: "این گونه متعلق به این محصول نیست." });
    expect(mocks.saveVariant).not.toHaveBeenCalled();
  });
});
