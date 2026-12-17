import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("./services", () => ({
  digikala: async () => [{ title: "عطر الف", price: 1_800_000, source: "دیجی‌کالا" }, { title: "عطر ب", price: 900_000, source: "دیجی‌کالا", rating: 4.5 }],
  torob: async () => [{ title: "عطر ج", price: 3_000_000, source: "ترب" }],
  places: async (what: string) => [{ title: `${what} یک`, source: "بلد", lat: 35.76, lng: 51.41 }, { title: `${what} دو`, source: "بلد", lat: 35.8, lng: 51.5 }],
}));
import { plan, wantsPlan } from "./plan";

const u = (text: string) => ({ role: "user" as const, text });
const at = { lat: 35.7575, lng: 51.41 };
describe("planning mode", () => {
  it("a birthday with dinner and after is a plan; a plain product is not", () => {
    expect(wantsPlan([u("تولد دوستمه، یه کادو و یه رستوران خوب برای شام می‌خوام و بعدش یه برنامه")])).toBe(true);
    expect(wantsPlan([u("یخچال تا ۶۰ میلیون")])).toBe(false);
  });
  it("asks once, then answers with one part per need, within budget, with honest reasons", async () => {
    const first = [u("تولد دوستمه، یه کادو و رستوران و بعدش یه جای خوب")];
    const f = await plan(first, at, "ونک");
    expect(f.kind).toBe("form");
    const p = await plan([...first, { role: "assistant", text: "[form:plan] …" }, u("دوست · عطر · بودجه ۲ میلیون · ایتالیایی · ۴ نفر · کافه")], at, "ونک");
    if (p.kind !== "plan") throw new Error(p.kind);
    expect(p.parts.map((x) => x.key)).toEqual(["gift", "food", "after"]);
    expect(p.parts[0].items.every((x) => (x.price ?? 0) <= 2_000_000)).toBe(true);
    expect(p.parts[0].items[0].why).toContain("ارزان‌ترین گزینه");
    expect(p.parts[1].items[0].why).toContain("نزدیک‌تر از بقیه");
  });
});
