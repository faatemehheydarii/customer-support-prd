import "server-only";
import { budget as budgetOf, toLatin } from "./words";
import { digikala, divar, torob, type Item } from "./services";
import type { FormField, Msg } from "./agent";

/**
 * «A new phone with everything, on one budget» (Dec 17): phone + case + glass + wireless earbuds, paid partly by
 * selling the old phone. Jooya asks one priority question, estimates the old phone from Divar (labelled «تخمین»),
 * splits the budget, and shows one row per item with total and what is left. A follow-up changes one row only
 * («هندزفری ارزون‌تر», «گوشی یه مدل پایین‌تر», «هندزفری رو حذف کن»); when the money is short it says by how much
 * and offers two ways out. Every number is labelled: زنده (live search), تخمین (estimate). Nothing is bought or posted.
 */
import type { BundleAnswer, BundleRow, RowKey } from "./bundle-text";
export type { BundleAnswer, BundleRow, RowKey };
export type BundleForm = { kind: "form"; topic: "bundle"; cta: string; chips: string[]; title: string; fields: FormField[] };

const LABEL: Record<RowKey, string> = { phone: "گوشی", case: "قاب", glass: "گلس", buds: "هندزفری بی‌سیم" };
const OLD = /(آیفون|ایفون|iphone|سامسونگ|گلکسی|galaxy|شیائومی|ردمی|redmi|پوکو|poco)\s*([a-zA-Z]?\d{1,3}[a-zA-Z]?(?:\s*(?:پرو|مکس|پلاس|مینی|اولترا|pro|max|plus|mini|ultra))*)/i;
const fa = (n: number) => n.toLocaleString("fa-IR");
const mil = (n: number) => `${fa(Math.round(n / 1e5) / 10)} میلیون`;
const faNum = (t: string) => t.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
const settle = <X,>(p: Promise<X>) => p.catch(() => null);

export function wantsBundle(msgs: Msg[]): boolean {
  const last = msgs[msgs.length - 1]?.text ?? "";
  const open = msgs.some((m) => m.role === "assistant" && (m.text.startsWith("[bundle]") || m.text.startsWith("[form:bundle]")));
  if (open) return msgs[msgs.length - 2]?.text.startsWith("[form:bundle]") || /آگهی|ارزون|ارزان|عوض|بهتر|حذف|پایین|بالاتر|گرون|گران|قاب|گلس|هندزفری|گوشی/.test(last);
  return /گوشی|آیفون|ایفون|سامسونگ|شیائومی/.test(last) && /قاب|گلس|هندزفری|ایرپاد|ایربادز/.test(last) && /بودجه|عوض|بخرم|می‌خوام|میخوام/.test(last);
}

/** The phone the person owns, from the first message. */
function oldPhone(text: string) {
  const m = toLatin(text).match(OLD);
  if (!m) return null;
  const brand = /آیفون|ایفون|iphone/i.test(m[1]) ? "آیفون" : m[1];
  return { name: faNum(`${brand} ${m[2]}`.trim()), query: `${brand} ${m[2]}`.trim(), model: m[2] };
}

async function estimate(old: { query: string; model: string }) {
  const ads = await settle(divar(old.query));
  if (!ads) return null;
  const num = old.model.match(/\d+/)?.[0] ?? "";
  const variant = /پرو|مکس|پلاس|مینی|pro|max|plus|mini/i;
  const prices = ads.filter((x) => x.price && x.price > 1e6 && (!num || toLatin(x.title).includes(num)) && (variant.test(old.model) || !variant.test(x.title)) && !/خریدار|معاوضه|تعمیر|قطعات|اقساط/.test(x.title)).map((x) => x.price!).sort((a, b) => a - b);
  if (prices.length < 3) return null;
  return { price: prices[Math.floor(prices.length / 2)], n: prices.length };
}

/** The model name to match accessories to, from a shop's product title. */
export function modelOf(title: string): string | null {
  const t = toLatin(title);
  return t.match(/(galaxy\s+[a-z]\d{1,3}\s*(?:ultra|plus|fe|\+)?|iphone\s*\d{1,2}\s*(?:pro max|pro|plus)?|redmi\s+note\s*\d+\s*(?:pro\+?|pro)?|redmi\s+\d+[a-z]?|poco\s+[a-z]\d+\s*(?:pro)?|xiaomi\s+\d+[a-z]?\s*(?:pro|ultra)?)/i)?.[1]?.trim()
    ?? t.match(/(گلکسی\s*[a-z]\d{1,3}|آیفون\s*\d{1,2}\s*(?:پرو مکس|پرو|پلاس)?|ردمی\s*نوت\s*\d+)/i)?.[1]?.trim() ?? null;
}

const isPhone = (x: Item) => /گوشی موبایل|گوشی/.test(x.title) && !/قاب|گلس|محافظ|کاور|کابل|شارژر|هندزفری|هولدر|پایه|باتری\s/.test(x.title);
const fits = (x: Item, model: string) => {
  const words = toLatin(model).toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  const t = toLatin(x.title).toLowerCase();
  return words.every((w) => t.includes(w));
};

async function shop(q: string, max: number) {
  const [a, b] = await Promise.all([settle(digikala(q, max)), settle(torob(q, max))]);
  if (a === null && b === null) return null;
  return [...(a ?? []), ...(b ?? [])].filter((x) => x.price && x.price <= max);
}

async function pickPhone(cap: number, priority: string) {
  const qs = /قیمت/.test(priority) ? ["گوشی موبایل سامسونگ", "گوشی موبایل شیائومی"] : ["گوشی موبایل سامسونگ گلکسی", "گوشی موبایل شیائومی", "گوشی موبایل آیفون"];
  const got = await Promise.all(qs.map((q) => shop(q, cap)));
  if (got.every((g) => g === null)) return { down: true as const };
  const pool = got.flat().filter((x): x is Item => !!x && isPhone(x) && x.price! >= cap * 0.45 && !!modelOf(x.title));
  if (!pool.length) return { none: true as const };
  // price first: the cheapest phone that is still decent; camera/battery: the strongest the money allows
  const sorted = pool.sort((a, b) => b.price! - a.price!);
  const pick = /قیمت/.test(priority) ? sorted[Math.floor(sorted.length * 0.6)] ?? sorted[sorted.length - 1] : sorted[0];
  return { item: pick };
}

async function pickAccessory(key: Exclude<RowKey, "phone">, model: string, cap: number, cheaper = false) {
  const q = key === "case" ? `قاب ${model}` : key === "glass" ? `گلس ${model}` : "هندزفری بی سیم";
  const got = await shop(q, cap);
  if (got === null) return { down: true as const };
  const want = key === "case" ? /قاب|کاور/ : key === "glass" ? /گلس|محافظ صفحه/ : /هندزفری|ایرباد|ایرپاد|هدفون/;
  const pool = got.filter((x) => want.test(x.title) && (key === "buds" ? /بی ?سیم|بلوتوث|wireless/i.test(x.title) : fits(x, model)));
  if (!pool.length) return { none: true as const };
  const byPrice = pool.sort((a, b) => a.price! - b.price!);
  // a sensible middle, or the cheapest when asked for cheaper
  return { item: cheaper ? byPrice[0] : byPrice[Math.floor(byPrice.length / 2)] };
}

const CAP = { case: 1_500_000, glass: 600_000, buds: 5_000_000 } as const;

function finish(rows: BundleRow[], money: number, includesSale: boolean, sale: BundleAnswer["sale"], priority: string, why: string): BundleAnswer {
  const total = rows.reduce((s, r) => s + (r.item?.price ?? 0), 0);
  const left = money - total;
  const phone = rows.find((r) => r.key === "phone")?.item;
  const short = left < 0;
  return {
    kind: "bundle", chips: ["پکیج گوشی", priority, `بودجه ${mil(money)}`], title: short ? `${mil(-left)} کم داریم` : "پکیج شما، در یک بودجه",
    budget: money, includesSale, sale, rows, total, left,
    reason: why || (phone ? `قاب و گلس مخصوص ${faNum(modelOf(phone.title) ?? "همین مدل")} انتخاب شده‌اند.` : ""),
    next: short ? ["گوشی یه مدل پایین‌تر", "هندزفری رو فعلاً حذف کن"] : ["هندزفری ارزون‌تر", "گوشی یه مدل پایین‌تر", "متن آگهی گوشی قبلیم رو بنویس"],
  };
}

function readBundle(text: string) {
  const get = (k: string) => text.match(new RegExp(`${k}=([^¦]*)`))?.[1]?.trim() ?? "";
  const rows: BundleRow[] = (["phone", "case", "glass", "buds"] as RowKey[]).flatMap<BundleRow>((k) => {
    const v = get(k);
    if (!v) return [];
    if (v === "-") return [{ key: k, label: LABEL[k], item: null, tag: "زنده" as const }];
    const [title, price, source, url] = v.split("|");
    return [{ key: k, label: LABEL[k], item: { title, price: Number(price), source, url: url || undefined }, tag: "زنده" as const }];
  });
  const [salePrice, saleTitle] = get("sale").split("|");
  return { budget: Number(get("budget")), sale: Number(salePrice) ? { title: saleTitle, price: Number(salePrice), tag: "تخمین" as const } : undefined, includesSale: get("inc") === "1", rows, priority: get("pri") };
}

export async function bundleTurn(msgs: Msg[]): Promise<BundleAnswer | BundleForm | { kind: "message"; chips: string[]; text: string; next: string[] } | { kind: "listing"; chips: string[]; title: string; adTitle: string; adText: string; price: number | null; postUrl: string; next: string[] }> {
  const last = msgs[msgs.length - 1].text;
  const prev = [...msgs].reverse().find((m) => m.role === "assistant" && m.text.startsWith("[bundle]"));
  const asked = msgs[msgs.length - 2]?.text.startsWith("[form:bundle]");
  const first = msgs.find((m) => m.role === "user" && /قاب|گلس|هندزفری/.test(m.text))?.text ?? last;

  // 1 — one priority question, nothing else is unclear
  if (!prev && !asked) {
    return {
      kind: "form", topic: "bundle", cta: "پکیج را بچین", chips: ["گوشی", "قاب", "گلس", "هندزفری", "فروش گوشی قبلی"],
      title: "برای گوشی جدید کدام مهم‌تر است؟",
      fields: [{ key: "priority", type: "choice", label: "اولویت گوشی", groups: [{ title: "", options: ["دوربین", "باتری", "قیمت"] }], other: false }],
    };
  }

  // 3 — change one row, keep the rest
  if (prev) {
    const b = readBundle(prev.text);
    const rows = b.rows.map((r) => ({ ...r }));
    const money = b.budget;
    const phone = rows.find((r) => r.key === "phone")?.item;
    const model = phone ? modelOf(phone.title) ?? "" : "";
    if (/آگهی/.test(last)) {
      const old = oldPhone(first);
      const name = b.sale?.title || old?.name || "گوشی";
      return { kind: "listing", chips: [name, "آگهی دیوار"], title: "متن آگهی آماده است. هر جا لازم است عوضش کنید:", adTitle: `${name}، سالم`, adText: `${name}، سالم و بدون تعمیر. همه‌چیز درست کار می‌کند. قیمت بر اساس آگهی‌های مشابه دیوار است.`, price: b.sale?.price ? Math.round(b.sale.price / 1e5) * 1e5 : null, postUrl: "https://divar.ir/new", next: ["هندزفری ارزون‌تر"] };
    }
    const which: RowKey | null = /هندزفری|ایرپاد/.test(last) ? "buds" : /گلس/.test(last) ? "glass" : /قاب/.test(last) ? "case" : /گوشی/.test(last) ? "phone" : null;
    if (!which) return { kind: "message", chips: ["پکیج"], text: "کدام ردیف را عوض کنم؟ گوشی، قاب، گلس یا هندزفری.", next: ["هندزفری ارزون‌تر", "گوشی یه مدل پایین‌تر"] };
    const row = rows.find((r) => r.key === which)!;
    if (/حذف|نمی‌خوام|نمیخوام|لازم نیست/.test(last)) {
      row.item = null;
      return finish(rows, money, b.includesSale, b.sale, b.priority, `${LABEL[which]} را برداشتم؛ بقیه‌ی ردیف‌ها همان قبلی است.`);
    }
    const cheaper = /ارزون|ارزان|پایین/.test(last);
    if (which === "phone") {
      const cap = Math.max(1, (row.item?.price ?? money) * (cheaper ? 0.85 : 1.25));
      const p = await pickPhone(Math.min(cap, cheaper ? cap : money), "دوربین");
      if (!("item" in p) || !p.item) return { kind: "message", chips: ["گوشی"], text: "down" in p ? "اتصال ما به فروشگاه‌ها همین الان جواب نداد و در دست بررسی است؛ پکیج قبلی سر جایش است. چند دقیقه‌ی دیگر دوباره بپرسید." : "گوشی دیگری در این محدوده پیدا نکردم؛ پکیج قبلی سر جایش است.", next: ["هندزفری ارزون‌تر"] };
      row.item = p.item;
      // a new phone needs its own case and glass
      const m = modelOf(p.item.title) ?? "";
      for (const k of ["case", "glass"] as const) {
        const r = rows.find((x) => x.key === k);
        if (!r) continue;
        const a = await pickAccessory(k, m, CAP[k]);
        r.item = "item" in a && a.item ? a.item : null;
      }
      return finish(rows, money, b.includesSale, b.sale, b.priority, `گوشی را عوض کردم و قاب و گلس را هم مخصوص ${faNum(m || "مدل تازه")} گرفتم.`);
    }
    const cap = cheaper && row.item?.price ? row.item.price * 0.8 : CAP[which];
    const a = await pickAccessory(which, model, cap, cheaper);
    if (!("item" in a) || !a.item) return { kind: "message", chips: [LABEL[which]], text: "down" in a ? "اتصال ما به فروشگاه‌ها همین الان جواب نداد؛ پکیج قبلی سر جایش است." : `${LABEL[which]} ارزان‌تری که با ${faNum(model)} جور باشد پیدا نکردم؛ پکیج قبلی سر جایش است.`, next: [] };
    row.item = a.item;
    return finish(rows, money, b.includesSale, b.sale, b.priority, `فقط ${LABEL[which]} عوض شد؛ بقیه همان قبلی است و جمع دوباره حساب شد.`);
  }

  // 2 — build the package
  const priority = ["دوربین", "باتری", "قیمت"].find((p) => last.includes(p)) ?? "دوربین";
  const money = budgetOf(first) ?? Number(toLatin(first).match(/(\d+)\s*میلیون/)?.[1] ?? 0) * 1e6;
  if (!money) return { kind: "message", chips: ["پکیج"], text: "کل بودجه را بگویید (مثلاً ۶۰ میلیون) تا پکیج را بچینم.", next: [] };
  const includesSale = /با پول فروش|با فروش|روی هم|با احتساب/.test(first);
  const old = oldPhone(first);
  const est = old ? await estimate(old) : null;
  const sale = old && est ? { title: old.name, price: est.price, tag: "تخمین" as const, n: est.n } : undefined;
  // «۶۰ میلیون با پول فروش گوشی قبلی» = 60 in total; otherwise the sale adds to it
  const pot = includesSale ? money : money + (sale?.price ?? 0);
  const reserve = priority === "قیمت" ? 3_000_000 : 5_500_000;
  const p = await pickPhone(pot - reserve, priority);
  if ("down" in p) return { kind: "message", chips: ["پکیج"], text: "اتصال ما به دیجی‌کالا و ترب همین الان جواب نداد و در دست بررسی است. بدون قیمت زنده پکیج نمی‌چینم؛ چند دقیقه‌ی دیگر دوباره بپرسید.", next: [] };
  if (!("item" in p) || !p.item) return { kind: "message", chips: ["پکیج"], text: `با ${mil(pot)} گوشی‌ای که با قاب و گلس و هندزفری در بودجه جا شود پیدا نکردم. بودجه را کمی بیشتر کنید یا هندزفری را فعلاً کنار بگذارید.`, next: ["هندزفری لازم نیست"] };
  const model = modelOf(p.item.title) ?? "";
  const rows: BundleRow[] = [{ key: "phone", label: LABEL.phone, item: p.item, tag: "زنده" }];
  for (const k of ["case", "glass", "buds"] as const) {
    const a = await pickAccessory(k, model, CAP[k]);
    rows.push({ key: k, label: LABEL[k], item: "item" in a && a.item ? a.item : null, tag: "زنده" });
  }
  const out = finish(rows, pot, includesSale, sale, priority, "");
  if (!sale && old) out.note = `قیمت ${old.name} را از دیوار مطمئن درنیاوردم؛ بودجه را همان ${mil(money)} گرفتم.`;
  if (sale) out.note = includesSale ? `${mil(money)} کل بودجه است، شامل حدود ${mil(sale.price)} از فروش ${sale.title} (تخمین از ${fa(sale.n ?? 0)} آگهی دیوار، نه قیمت قطعی).` : `بودجه: ${mil(money)} شما + حدود ${mil(sale.price)} از فروش ${sale.title} (تخمین از ${fa(sale.n ?? 0)} آگهی دیوار).`;
  const missing = rows.filter((r) => !r.item).map((r) => r.label);
  if (missing.length) out.note = `${out.note ?? ""} ${missing.join(" و ")} مخصوص این مدل را الان پیدا نکردم.`.trim();
  return out;
}
