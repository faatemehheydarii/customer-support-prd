import { describe, expect, it } from "vitest";
import { faNumber, normalizeFa } from "./format";

describe("format", () => {
  it("uses Persian digits", () => {
    expect(faNumber(2450000)).toBe("۲٬۴۵۰٬۰۰۰");
  });
  it("normalizes Arabic letters and digits for search", () => {
    expect(normalizeFa("كيف ۱۲")).toBe("کیف 12");
  });
});
