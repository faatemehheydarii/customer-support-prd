import { describe, expect, it } from "vitest";
import { ACCESSORY, budget, clean, hasDetail, isSell, nounOf } from "./words";

describe("jooya live words", () => {
  it("reads selling and asks for details when they are missing", () => {
    expect(isSell("می‌خوام یخچالمو توی دیوار بفروشم")).toBe(true);
    expect(hasDetail("می‌خوام یخچالمو توی دیوار بفروشم")).toBe(false);
    expect(hasDetail("ساید بای ساید اسنوا، ۵ سال کار")).toBe(true);
    expect(nounOf("می‌خوام یخچالمو توی دیوار بفروشم")).toBe("یخچال");
  });
  it("keeps the product words and the budget apart", () => {
    expect(budget("یه یخچال تا ۶۰ میلیون می‌خوام")).toBe(60_000_000);
    expect(budget("سرخ‌کن زیر ۸٫۵ میلیون")).toBe(8_500_000);
    expect(clean("یه یخچال تا ۶۰ میلیون می‌خوام، جاش ۷۰ سانته")).toBe("یخچال جاش 70 سانته");
    expect(clean("می‌خوام یخچالمو توی دیوار بفروشم")).toBe("یخچال");
  });
  it("drops accessories that only share a word", () => {
    expect(ACCESSORY.test("مگنت یخچال طرح دوچرخه")).toBe(true);
    expect(ACCESSORY.test("یخچال 10 فوت کلور مدل Mini")).toBe(false);
  });
});
