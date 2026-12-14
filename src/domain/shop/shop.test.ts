import { describe, expect, it } from "vitest";
import { understandShop, parseMoney, mergeNeeds } from "./understand";
import { applyFeedback, bestOffer, freshness, rank } from "./rank";
import { decideShop, type ShopInput } from "./decide";
import type { ShopOffer, ShopProduct, ShopVocabulary } from "./types";

const now = new Date("2026-12-12T10:00:00Z");
const ago = (m: number) => new Date(now.getTime() - m * 60_000);
const offer = (store: string, price: number, o: Partial<ShopOffer> = {}): ShopOffer => ({
  storeId: store, storeSlug: store, storeName: store, price, availability: "in_stock", url: `https://${store}.example/p`, urlBroken: false,
  warranty: null, shipping: null, delivery: null, updatedAt: ago(10), thresholdMinutes: 120, sourceFailed: false, conflicting: false, ...o,
});
const product = (slug: string, brand: string, price: number, extra: Partial<ShopProduct> = {}): ShopProduct => ({
  id: slug, slug, name: `سرخ‌کن ${brand} ${slug}`, brand, model: slug.toUpperCase(), category: "airfryer", specs: { "حجم (لیتر)": "۴" },
  widthCm: 30, depthCm: 30, heightCm: 30, style: "مدرن", colors: ["مشکی"], qualityTier: 2, imageUrl: null, guides: [], warranty: null,
  offers: [offer("a", price)], ...extra,
});
const vocab: ShopVocabulary = {
  categories: [{ key: "airfryer", label: "سرخ‌کن بدون روغن", size: "small", compare: ["حجم (لیتر)"] }, { key: "fridge", label: "یخچال و فریزر", size: "large", compare: [] }],
  brands: ["فیلیپس", "تفال", "سامسونگ", "ال‌جی"], styles: ["مدرن", "کلاسیک"], colors: ["مشکی", "سفید"],
  products: [], stores: [{ slug: "a", name: "خانه‌لوکس" }], topics: [],
};
const products = [
  product("p1", "فیلیپس", 11_000_000, { qualityTier: 3 }),
  product("p2", "تفال", 7_500_000),
  product("p3", "پارس", 3_900_000, { qualityTier: 1, style: "ساده" }),
  product("p4", "تفال", 6_000_000, { offers: [offer("a", 6_000_000, { availability: "out_of_stock" })] }),
  product("p5", "دلونگی", 14_000_000, { offers: [offer("b", 14_000_000, { updatedAt: ago(300) })] }),
];
const fmt = { price: (n: number) => `${n}`, num: (n: number) => `${n}` };
const input = (text: string, extra: Partial<ShopInput> = {}): ShopInput => ({
  u: understandShop(text, vocab), text, needs: {}, products, categories: vocab.categories, stores: [], knowledge: [],
  lastRound: [], shown: [], hostStore: null, now, fmt, ...extra,
});

describe("understandShop (US-08-01)", () => {
  it("category and budget", () => {
    const u = understandShop("یه سرخ‌کن بدون روغن زیر ۸ میلیون می‌خوام", vocab);
    expect(u.intent).toBe("shop");
    expect(u.needs).toMatchObject({ category: "airfryer", budgetMax: 8_000_000 });
  });
  it("brand to avoid", () => expect(understandShop("یخچال ساید زیر ۱۰۰ میلیون، ال‌جی نه", vocab).needs).toMatchObject({ category: "fridge", budgetMax: 100_000_000, brandOut: ["ال‌جی"] }));
  it("money in words and with separators", () => {
    expect(parseMoney("شصت میلیون")).toBe(60_000_000);
    expect(parseMoney("۱۵٬۰۰۰٬۰۰۰ تومان")).toBe(15_000_000);
  });
  it("feedback and more", () => {
    expect(understandShop("ارزون‌تر نداری؟", vocab)).toMatchObject({ intent: "feedback", feedback: "cheaper" });
    expect(understandShop("پیشنهادهای بیشتر", vocab).intent).toBe("more");
  });
  it("a new category replaces the old needs", () => expect(mergeNeeds({ category: "fridge", budgetMax: 1 }, { category: "airfryer" })).toEqual({ category: "airfryer" }));
});

describe("rank and freshness (EP-08, EP-09)", () => {
  it("stale offer is not fresh", () => expect(freshness(offer("x", 1, { updatedAt: ago(121) }), now)).toBe("stale"));
  it("failed source is stale", () => expect(freshness(offer("x", 1, { sourceFailed: true }), now)).toBe("stale"));
  it("budget counts only fresh prices; all-out-of-stock products are hidden", () => {
    const ids = rank(products, { category: "airfryer", budgetMax: 15_000_000 }, now).map((r) => r.product.id);
    expect(ids).not.toContain("p4");
    expect(ids).not.toContain("p5");
  });
  it("best offer is the lowest fresh price", () => {
    const p = product("x", "فیلیپس", 0, { offers: [offer("a", 10), offer("b", 8, { updatedAt: ago(500) }), offer("c", 9)] });
    expect(bestOffer(p, now)?.storeSlug).toBe("c");
  });
  it("cheaper feedback lowers the budget below the shown prices", () => {
    const shown = rank(products, { category: "airfryer" }, now).slice(0, 2);
    const n = applyFeedback({ category: "airfryer" }, "cheaper", shown);
    expect(n.budgetMax).toBeLessThan(Math.min(...shown.map((r) => r.best!.price!)));
  });
});

describe("decideShop", () => {
  it("at most three cards with a reason", () => {
    const d = decideShop(input("سرخ‌کن بدون روغن زیر ۲۰ میلیون"));
    const block = d.replies[0].shop;
    expect(block?.kind).toBe("products");
    if (block?.kind === "products") {
      expect(block.cards.length).toBeLessThanOrEqual(3);
      expect(block.cards.every((c) => c.reason.length > 0)).toBe(true);
    }
  });
  it("more does not repeat shown products", () => {
    const first = decideShop(input("سرخ‌کن بدون روغن زیر ۲۰ میلیون"));
    const d = decideShop(input("پیشنهادهای بیشتر", { needs: first.needs, shown: first.round!, lastRound: first.round! }));
    const ids = d.replies[0].shop?.kind === "products" ? d.replies[0].shop.cards.map((c) => c.productId) : [];
    expect(ids.some((id) => first.round!.includes(id))).toBe(false);
  });
  it("names the criterion that emptied the result", () => {
    const d = decideShop(input("سرخ‌کن بدون روغن زیر ۱ میلیون"));
    expect(d.replies[0].body).toContain("بودجه");
  });
  it("asks the category when unknown", () => expect(decideShop(input("کمکم کن انتخاب کنم")).replies[0].action?.kind).toBe("starters"));
  it("human request → referral", () => expect(decideShop(input("می‌خوام با پشتیبان صحبت کنم")).handoff).toBe("customer_request"));
  it("safety words come first", () => expect(decideShop(input("سرخ‌کنم بوی سوختگی میده")).replies[0].body).toContain("از برق جدا کنید"));
});

describe("fridge type as a need", () => {
  it("«ساید بای ساید» becomes a feature so other fridge types are not offered", () => {
    const u = understandShop("یخچال ساید بای ساید تا ۸۰ میلیون می‌خوام", vocab);
    expect(u.needs.features).toContain("ساید بای ساید");
    expect(u.needs.budgetMax).toBe(80_000_000);
  });
});

describe("audit quick wins (UX-01, UX-07, UX-08)", () => {
  it("a greeting is answered with a greeting, thanks with «خواهش می‌کنم»", () => {
    expect(decideShop(input("سلام")).replies[0].body.startsWith("سلام")).toBe(true);
    expect(decideShop(input("ممنون")).replies[0].body.startsWith("خواهش می‌کنم")).toBe(true);
  });
  it("old prices are named as old, not as «not found» (UX-01)", () => {
    const stale = products.map((p) => ({ ...p, offers: p.offers.map((o) => ({ ...o, updatedAt: ago(500) })) }));
    const body = decideShop(input("سرخ‌کن بدون روغن زیر ۲۰ میلیون", { products: stale })).replies[0].body;
    expect(body).toContain("به‌روز نیست");
  });
  it("a warranty question with a brand answers that brand's product (UX-07)", () => {
    const d = decideShop(input("گارانتی فیلیپس چطوره؟"));
    expect(d.replies[0].body).toContain("فیلیپس");
  });
});

describe("safety names the right product", () => {
  it("does not name a product of another category from the last round", () => {
    const d = decideShop(input("یخچالم بوی سوختگی میده", { lastRound: ["p1"] }));
    expect(d.replies[0].body).not.toContain("سرخ‌کن فیلیپس");
    expect(d.replies[0].body).toContain("ثبت برای پشتیبانی");
  });
});

describe("package and width question (Ava, Saeed, Dec 14)", () => {
  const fridge = (slug: string, price: number, tier: number, w = 70) => product(slug, "سامسونگ", price, { category: "fridge", qualityTier: tier, widthCm: w });
  const mixed = [...products, fridge("f1", 40_000_000, 1), fridge("f2", 60_000_000, 2), fridge("f3", 90_000_000, 3), fridge("f4", 120_000_000, 3, 90)];
  it("two appliances in one message is a package; it asks the total budget first", () => {
    const u = understandShop("یه یخچال و یه سرخ‌کن می‌خوام", vocab);
    expect(u).toMatchObject({ intent: "bundle", bundle: { cats: ["fridge", "airfryer"] } });
    const d = decideShop(input("یه یخچال و یه سرخ‌کن می‌خوام", { products: mixed }));
    expect(d.replies[0].action?.kind).toBe("starters");
    expect(d.needs.bundle?.cats).toEqual(["fridge", "airfryer"]);
  });
  it("a budget answer fills the package within the budget", () => {
    const d = decideShop(input("تا ۸۰ میلیون", { products: mixed, needs: { bundle: { cats: ["fridge", "airfryer"] } } }));
    const shop = d.replies[0].shop;
    expect(shop?.kind).toBe("bundle");
    if (shop?.kind === "bundle") expect(shop.total).toBeLessThanOrEqual(80_000_000);
  });
  it("«کمکم کن انتخاب کنم» starts over even with old needs", () => {
    const d = decideShop(input("کمکم کن انتخاب کنم", { products: mixed, needs: { category: "fridge", budgetMax: 100_000_000 } }));
    expect(d.needs).toEqual({});
    expect(d.replies[0].action?.kind).toBe("starters");
  });
  it("large appliance: asks the width once when it narrows the choice", () => {
    const d = decideShop(input("یخچال تا ۱۵۰ میلیون", { products: mixed }));
    expect(d.replies[0].body).toContain("عرض");
    const d2 = decideShop(input("عرض مهم نیست", { products: mixed, needs: d.needs }));
    expect(d2.replies[0].shop?.kind).toBe("products");
  });
});
