import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { jabama, nightsNote, snappfood } from "./services";

afterEach(() => vi.unstubAllGlobals());
const res = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });

it("jabama answers wrapped in result are read", async () => {
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(res({ result: { search_patch: { types: ["villa"] }, titles: [{ title: "ویلا" }, { title: "شمال" }] } }))
    .mockResolvedValueOnce(res({ result: { items: [{ name: "ویلای جنگلی", code: 123, kind: "villa", min_price: 50_000_000, location: { cityFa: "رامسر" }, rate_review: { score: 4.6 } }] } })));
  const r = await jabama("ویلا شمال");
  expect(r.understood).toEqual(["ویلا", "شمال"]);
  expect(r.items[0]).toMatchObject({ title: "ویلای جنگلی", price: 5_000_000, sub: "رامسر", url: "https://www.jabama.com/stay/villa-123" });
});

it("snappfood: restaurant name from the vendor list, Rial turned to Toman", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(res({ data: {
    product_variations: { items: [{ title: "پیتزا پپرونی", price: 4_500_000, vendorCode: "abc" }, { title: "پیتزا مخصوص", price: 5_200_000, vendorCode: "xyz" }] },
    vendor: { items: [{ code: "abc", title: "پیتزا شیلا" }, { code: "xyz", title: "پیتزا نایس" }] },
  } })));
  const r = await snappfood("پیتزا", { lat: 35.7, lng: 51.4 });
  expect(r.map((x) => [x.title, x.price])).toEqual([["پیتزا شیلا", 450_000], ["پیتزا نایس", 520_000]]);
});

describe("stay prices", () => {
  it("Persian digits and a per-night price", () => {
    expect(nightsNote(6_800_000, 2)).toBe("برای ۲ شب · هر شب حدود ۳٫۴ میلیون");
  });
});
