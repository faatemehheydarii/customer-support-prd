import { describe, expect, it } from "vitest";
import { stockOutcome } from "../rules/stock";
import { verifyComposed } from "./verify";
import { understandByRules } from "./understand";

const now = new Date("2026-12-05T10:00:00Z");
const ago = (min: number) => new Date(now.getTime() - min * 60_000);

describe("stockOutcome (EP-02)", () => {
  it("fresh in stock", () => expect(stockOutcome({ availability: "in_stock", verifiedAt: ago(10) }, 60, now).result).toBe("in_stock"));
  it("stale is never «موجود»", () => expect(stockOutcome({ availability: "in_stock", verifiedAt: ago(61) }, 60, now)).toEqual({ result: "unknown", discrepancy: "stale" }));
  it("no threshold", () => expect(stockOutcome({ availability: "in_stock", verifiedAt: ago(1) }, null, now)).toEqual({ result: "unknown", discrepancy: "threshold_unset" }));
  it("no record", () => expect(stockOutcome(null, 60, now)).toEqual({ result: "unknown", discrepancy: "no_source" }));
  it("future verifiedAt", () => expect(stockOutcome({ availability: "out_of_stock", verifiedAt: new Date(now.getTime() + 3_600_000) }, 60, now)).toEqual({ result: "unknown", discrepancy: "invalid_verified_at" }));
});

describe("verifyComposed (DEC-52)", () => {
  const facts = "مرجوعی تا ۷ روز تقویمی پس از تحویل ممکن است.";
  it("accepts a rewording", () => expect(verifyComposed("می‌توانید تا ۷ روز بعد از تحویل مرجوع کنید.", facts)).toBe(true));
  it("rejects a new number", () => expect(verifyComposed("تا ۱۰ روز می‌توانید مرجوع کنید.", facts)).toBe(false));
  it("rejects a stock claim", () => expect(verifyComposed("کالا موجود است و تا ۷ روز مرجوعی دارد.", facts)).toBe(false));
});

describe("understandByRules", () => {
  const v = { products: ["مانتو الف", "مانتو ب"], colors: ["کرم", "سرمه‌ای", "آبی", "آبی روشن"], sizes: ["S", "M", "L", "32"], attributes: { فصل: ["تابستان"] }, topics: ["ارسال", "مرجوعی"] };
  it("stock with variant", () => expect(understandByRules("مانتو ب سرمه ای L موجوده؟", v)).toMatchObject({ intent: "stock", product: "مانتو ب", color: "سرمه‌ای", size: "L" }));
  it("clarify answer uses the asked product", () => expect(understandByRules("کرم L", v, { clarifyProduct: "مانتو الف" })).toMatchObject({ intent: "stock", product: "مانتو الف", color: "کرم", size: "L" }));
  it("longest color wins", () => expect(understandByRules("مانتو الف آبی روشن M", v).color).toBe("آبی روشن"));
  it("order code", () => expect(understandByRules("سفارش ۱۲۳۴ کجاست", v)).toMatchObject({ intent: "order", orderCode: "1234" }));
  it("human", () => expect(understandByRules("می‌خوام با پشتیبان حرف بزنم", v).intent).toBe("human"));
  it("knowledge", () => expect(understandByRules("هزینه ارسال چقدره", v)).toMatchObject({ intent: "knowledge", topic: "ارسال" }));
});

describe("purchase obstacles (US-08-03)", () => {
  const v = { products: ["مانتو الف", "مانتو پ"], colors: ["کرم"], sizes: ["M", "L"], attributes: {}, topics: [] };
  it("price", () => expect(understandByRules("گرونه", v)).toMatchObject({ intent: "rescue", obstacle: "price" }));
  it("compare", () => expect(understandByRules("مانتو الف بهتره یا مانتو پ؟", v)).toMatchObject({ intent: "rescue", obstacle: "compare", products: ["مانتو الف", "مانتو پ"] }));
  it("size", () => expect(understandByRules("M بگیرم یا L؟", v)).toMatchObject({ intent: "rescue", obstacle: "size" }));
  it("doubt", () => expect(understandByRules("نمی‌دونم، مطمئن نیستم", v)).toMatchObject({ intent: "rescue", obstacle: "doubt" }));
  it("price question is not an obstacle", () => expect(understandByRules("قیمت مانتو الف چنده؟", v).intent).toBe("product_info"));
});
