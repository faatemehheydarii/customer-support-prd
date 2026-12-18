import "server-only";
import { budget, toLatin } from "./words";
import { digikala, places, torob, type Item } from "./services";
import type { FormField, Msg } from "./agent";
import { reasons } from "./why";

// Planning mode (Ava, Dec 16, the birthday screenshot): one request with several needs — a gift, a place to eat,
// something for after — is asked about once in one form, then answered as a short plan with one part per need,
// each from the service that fits (Digikala/Torob for the gift, Balad for places). Nothing is booked or paid.

export type PlanPart = { key: "gift" | "food" | "after" | "route" | "stay" | "see" | "day" | "budget" | "sell" | "buy"; title: string; note?: string; items: Item[] };
export type PlanAnswer = { kind: "plan"; chips: string[]; title: string; intro?: string; notice?: string; parts: PlanPart[]; map?: { me: { lat: number; lng: number }; points: { lat: number; lng: number; label: string }[] }; next: string[] };

const OCCASION = /تولد|سالگرد|مهمونی|مهمانی|دورهمی|جشن|قرار|ولنتاین|روز مادر|روز پدر/;
const NEED = { gift: /کادو|هدیه|سوپرایز/, food: /رستوران|شام|ناهار|غذا بخوریم|بیرون بریم/, after: /بعدش|بعد از (شام|اون|آن)|کافه|برنامه|تفریح|بگردیم|خوش بگذره/ };
const FOR = ["دوست", "همسر", "مادر", "پدر", "همکار", "خواهر یا برادر"];
const INTEREST: Record<string, string> = { "کتاب": "کتاب", "عطر": "عطر", "اکسسوری": "دستبند", "گجت": "هدفون بی سیم", "گل و گیاه": "گلدان", "لوازم خانه": "ماگ", "لوازم ورزشی": "قمقمه ورزشی" };
const CUISINE = ["ایرانی", "سنتی", "ایتالیایی", "فست‌فود", "دریایی", "کافه رستوران"];
const AFTER = ["کافه", "پارک", "شیرینی و دسر", "سینما"];
const AFTER_SEARCH: Record<string, string> = { "کافه": "کافه", "پارک": "پارک", "شیرینی و دسر": "شیرینی فروشی", "سینما": "سینما" };

const needsOf = (t: string) => (Object.keys(NEED) as (keyof typeof NEED)[]).filter((k) => NEED[k].test(t));

/** A request worth planning: an occasion with at least one need, or two needs or more in one go. */
export function wantsPlan(msgs: Msg[]): boolean {
  const last = msgs[msgs.length - 1]?.text ?? "";
  const prev = msgs[msgs.length - 2];
  if (prev?.role === "assistant" && prev.text.startsWith("[form:plan]")) return true;
  const n = needsOf(last).length;
  return n >= 2 || (OCCASION.test(last) && n >= 1);
}

const pick = (t: string, list: string[]) => list.find((x) => t.includes(x));

export type PlanForm = { kind: "form"; topic: "plan"; cta: string; chips: string[]; title: string; fields: FormField[] };

/** Ask once for what each need is missing; or, when enough is known, build the plan. */
export async function plan(msgs: Msg[], at: { lat: number; lng: number }, areaName: string): Promise<PlanForm | PlanAnswer> {
  const users = msgs.filter((m) => m.role === "user").map((m) => m.text);
  const first = users.find((u) => needsOf(u).length) ?? users[0] ?? "";
  const thread = users.join(" · ");
  const answered = msgs.some((m) => m.role === "assistant" && m.text.startsWith("[form:plan]"));
  const needs = needsOf(first);
  // A birthday or anniversary with a dinner but no word about a gift still gets one.
  if (/تولد|سالگرد/.test(first) && !needs.includes("gift")) needs.unshift("gift");
  const occasion = first.match(OCCASION)?.[0] ?? "برنامه";
  const interest = pick(thread, Object.keys(INTEREST));
  const cuisine = pick(thread, CUISINE);
  const after = pick(thread, AFTER);
  const max = budget(thread);
  const people = Number(toLatin(thread).match(/(\d+)\s*نفر/)?.[1]) || null;

  if (!answered) {
    const fields: FormField[] = [
      ...(needs.includes("gift") && !interest ? [{ key: "for", type: "choice" as const, label: "کادو برای", groups: [{ title: "", options: FOR }], other: false }, { key: "interest", type: "choice" as const, label: "به چی علاقه دارد؟", groups: [{ title: "", options: Object.keys(INTEREST) }], other: false }] : []),
      ...(needs.includes("gift") && !max ? [{ key: "budget", type: "text" as const, label: "بودجه‌ی کادو (اختیاری)، مثلاً ۲ میلیون", optional: true }] : []),
      ...(needs.includes("food") && !cuisine ? [{ key: "cuisine", type: "choice" as const, label: "رستوران چه سبکی؟", groups: [{ title: "", options: CUISINE }], other: false }] : []),
      ...(needs.includes("food") && !people ? [{ key: "people", type: "number" as const, label: "چند نفرید؟", unit: "نفر", min: 1, max: 20 }] : []),
      ...(needs.includes("after") && !after ? [{ key: "after", type: "choice" as const, label: "بعد از شام چه حالی؟", groups: [{ title: "", options: AFTER }], other: false }] : []),
    ];
    if (fields.length) return { kind: "form", topic: "plan", cta: "برنامه را بچین", chips: [occasion, ...needs.map((n) => ({ gift: "کادو", food: "رستوران", after: "بعدش" })[n])], title: `برای اینکه ${occasion} خوب جور شود، این‌ها را بگویید:`, fields };
  }

  const parts: PlanPart[] = [];
  const settle = <X,>(p: Promise<X>) => p.catch(() => null);
  const giftWords = INTEREST[interest ?? ""] ?? "هدیه";
  const [dk, tb, food] = await Promise.all([
    needs.includes("gift") ? settle(digikala(giftWords, max)) : null,
    needs.includes("gift") ? settle(torob(giftWords, max)) : null,
    needs.includes("food") ? settle(places(`رستوران ${cuisine && cuisine !== "کافه رستوران" ? cuisine : ""}`.trim(), at, 3)) : null,
  ]);
  if (needs.includes("gift")) {
    const all = [...(dk ?? []), ...(tb ?? [])].filter((x) => x.price && (!max || x.price <= max));
    const items = reasons(all, { max, priority: "price" }).slice(0, 3);
    parts.push({ key: "gift", title: `کادو${interest ? `: ${interest}` : ""}`, note: max ? `تا ${(max / 1e6).toLocaleString("fa-IR")} میلیون تومان` : undefined, items });
  }
  const eat = (food ?? []).slice(0, 3);
  if (needs.includes("food")) parts.push({ key: "food", title: `رستوران${cuisine ? ` ${cuisine}` : ""} نزدیک ${areaName}`, note: people ? `برای ${people.toLocaleString("fa-IR")} نفر؛ رزرو را خودتان با رستوران هماهنگ می‌کنید` : undefined, items: reasons(eat, { from: at }) });
  if (needs.includes("after")) {
    const hub = eat.find((x) => x.lat && x.lng);
    const kind = AFTER_SEARCH[after ?? "کافه"];
    const near = await settle(places(kind, hub ? { lat: hub.lat!, lng: hub.lng! } : at, 1.5));
    parts.push({ key: "after", title: `بعدش: ${after ?? "کافه"}${hub ? ` نزدیک ${hub.title}` : ""}`, items: reasons((near ?? []).slice(0, 3), { from: hub ? { lat: hub.lat!, lng: hub.lng! } : at }) });
  }
  const points = parts.flatMap((p) => p.items).filter((x) => x.lat && x.lng).map((x) => ({ lat: x.lat!, lng: x.lng!, label: x.title }));
  // When a service did not answer, say it plainly, keep what worked, and say what can still be asked (Ava, Dec 17).
  const down = [needs.includes("gift") && dk === null && tb === null ? "فروشگاه‌ها (دیجی‌کالا و ترب)" : null, needs.includes("food") && food === null ? "بلد (رستوران‌ها و کافه‌ها)" : null].filter(Boolean);
  const notice = down.length ? `اتصال ما به ${down.join(" و ")} همین الان جواب نداد و در دست بررسی است. بقیه‌ی برنامه را چیدم؛ چند دقیقه‌ی دیگر دوباره بپرسید تا آن بخش را هم کامل کنم. تا آن موقع خرید، فروش در دیوار، مسیر و فال حافظ در دسترس است.` : undefined;
  return {
    kind: "plan", chips: [occasion, interest, cuisine, after].filter(Boolean) as string[], title: `برنامه‌ی ${occasion}`,
    notice, parts, map: points.length ? { me: at, points } : undefined,
    // Follow-ups that the normal search answers on its own.
    next: [
      ...(needs.includes("gift") ? [`${giftWords} ارزان‌تر${max ? ` تا ${(Math.round(max / 2e5) / 10).toLocaleString("fa-IR")} میلیون` : ""}`] : []),
      ...(needs.includes("food") ? [`رستوران ${cuisine && cuisine !== "کافه رستوران" ? `${cuisine} ` : ""}دیگه نزدیک ${areaName}`] : []),
      `کافه نزدیک ${areaName}`,
    ],
  };
}
