import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  AccessError: class extends Error {
    constructor(public status: 401 | 403) {
      super();
    }
  },
  revalidatePath: vi.fn(),
  requireStorePermission: vi.fn(),
  saveKnowledge: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/server/auth/guards", () => ({
  AccessError: mocks.AccessError,
  requireStorePermission: mocks.requireStorePermission,
}));
vi.mock("@/server/store/knowledge", () => ({ saveKnowledge: mocks.saveKnowledge }));

import { saveKnowledgeAction } from "./actions";

const validInput = { topic: "ارسال", question: "هزینهٔ ارسال چقدر است؟", body: "هزینه به نشانی و شیوهٔ ارسال بستگی دارد.", validUntil: null };

describe("saveKnowledgeAction", () => {
  beforeEach(() => {
    mocks.revalidatePath.mockReset();
    mocks.requireStorePermission.mockReset().mockResolvedValue({ id: "store-user-1" });
    mocks.saveKnowledge.mockReset().mockResolvedValue({ ok: true, sourceId: "knowledge-1", versionNo: 2 });
  });

  it("checks the knowledge permission before validation or writes", async () => {
    mocks.requireStorePermission.mockRejectedValue(new mocks.AccessError(403));

    await expect(saveKnowledgeAction(null, validInput, true, null)).resolves.toEqual({
      ok: false,
      error: "دسترسی شما به این بخش تغییر کرده است.",
    });
    expect(mocks.saveKnowledge).not.toHaveBeenCalled();
  });

  it("rejects empty required text and impossible dates before writing", async () => {
    await expect(saveKnowledgeAction(null, { ...validInput, body: " " }, false, null)).resolves.toEqual({
      ok: false,
      error: "متن پاسخ را بنویسید.",
    });
    await expect(saveKnowledgeAction(null, { ...validInput, validUntil: "2026-02-31" }, false, null)).resolves.toEqual({
      ok: false,
      error: "تاریخ اعتبار معتبر نیست.",
    });
    expect(mocks.saveKnowledge).not.toHaveBeenCalled();
  });

  it("passes the opened approved version and stores the validity through the Tehran day", async () => {
    await expect(saveKnowledgeAction("knowledge-1", { ...validInput, validUntil: "2026-12-10" }, true, 1)).resolves.toEqual({
      ok: true,
      sourceId: "knowledge-1",
      versionNo: 2,
    });
    expect(mocks.saveKnowledge).toHaveBeenCalledWith(
      "knowledge-1",
      "store-user-1",
      { ...validInput, validUntil: "2026-12-10T23:59:59+03:30" },
      true,
      1,
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/store/knowledge");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/store/knowledge/knowledge-1");
  });

  it("preserves the service concurrency error", async () => {
    mocks.saveKnowledge.mockResolvedValue({ ok: false, error: "ویرایش هم‌زمان: این مورد را کس دیگری تغییر داده است." });

    await expect(saveKnowledgeAction("knowledge-1", validInput, false, 1)).resolves.toEqual({
      ok: false,
      error: "ویرایش هم‌زمان: این مورد را کس دیگری تغییر داده است.",
    });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});
