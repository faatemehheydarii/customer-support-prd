import "server-only";
import { z } from "zod";
import type { ModelPort, ModelResult } from "@/ports/model";
import { understandByRules } from "@/domain/assistant/understand";
import type { Understanding } from "@/domain/assistant/types";

// MODEL_PROVIDER=fake (default without a key) or openai-compatible (Liara AI, AvalAI).
export function getModel(): ModelPort {
  const key = process.env.MODEL_API_KEY;
  if (process.env.MODEL_PROVIDER === "fake" || !key || !process.env.MODEL_BASE_URL) return fake;
  return openAiCompatible(process.env.MODEL_BASE_URL, key, process.env.MODEL_NAME ?? "openai/gpt-4.1-mini");
}

const ok = <T,>(value: T, started: number): ModelResult<T> => ({ value, usage: null, cost: null, durationMs: Date.now() - started });

const fake: ModelPort = {
  name: "fake",
  async understand(i) {
    return ok(understandByRules(i.text, i.vocabulary, { clarifyProduct: i.clarifyProduct }), Date.now());
  },
  async compose(i) {
    return ok(i.facts, Date.now());
  },
  async summarize(i) {
    const last = i.transcript.split("\n").filter((l) => l.startsWith("مشتری:")).slice(-2).join(" ");
    return ok(`آخرین پیام‌های مشتری: ${last.replace(/مشتری:\s*/g, "")}`.slice(0, 400), Date.now());
  },
};

const understandingSchema = z.object({
  intent: z.enum(["stock", "product_info", "recommend", "rescue", "order", "knowledge", "human", "unknown"]),
  product: z.string().nullish(),
  color: z.string().nullish(),
  size: z.string().nullish(),
  orderCode: z.string().nullish(),
  topic: z.string().nullish(),
  attributes: z.record(z.string(), z.array(z.string())).nullish(),
});

/** The model reads intent; exact catalog values and explicit cues come from the rules (more reliable). */
function mergeWithRules(m: Understanding, r: Understanding, clarifyProduct?: string | null): Understanding {
  // Clear cues in this message win: the model saw earlier turns and can drift to an old topic.
  if (r.intent !== "unknown" && r.intent !== "knowledge") return { ...r, attributes: r.attributes ?? m.attributes };
  if (clarifyProduct && (r.color || r.size)) return { ...r, intent: "stock", product: clarifyProduct };
  const attributes = { ...(r.attributes ?? {}), ...(m.attributes ?? {}) };
  return {
    ...m,
    intent: m.intent === "unknown" ? r.intent : m.intent,
    product: m.product ?? r.product,
    color: m.color ?? r.color,
    size: m.size ?? r.size,
    orderCode: m.orderCode ?? r.orderCode,
    topic: m.topic ?? r.topic,
    attributes: Object.keys(attributes).length ? attributes : undefined,
  };
}

function openAiCompatible(baseUrl: string, apiKey: string, model: string): ModelPort {
  async function chat(messages: { role: string; content: string }[], json: boolean, signal: AbortSignal) {
    const started = Date.now();
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages, temperature: 0.2, ...(json ? { response_format: { type: "json_object" } } : {}) }),
      signal,
    });
    if (!res.ok) throw new Error(`model http ${res.status}`);
    const data = await res.json();
    const text: string = data?.choices?.[0]?.message?.content ?? "";
    const cost = typeof data?.usage?.total_cost_toman === "number" ? data.usage.total_cost_toman : null;
    return { text, usage: data?.usage ?? null, cost, durationMs: Date.now() - started };
  }

  return {
    name: model,
    async understand(i, signal) {
      const v = i.vocabulary;
      const sys = [
        "You classify one message from a customer of a Persian online clothing store. Reply with JSON only.",
        'Schema: {"intent": "stock|product_info|recommend|order|knowledge|human|unknown", "product"?: string, "color"?: string, "size"?: string, "orderCode"?: string, "topic"?: string, "attributes"?: {name: string[]}}',
        "stock = asks if a product/variant is available. product_info = price or material of a named product. recommend = wants suggestions by need/season/use. order = order status or tracking. knowledge = store policy (shipping, returns, payment, discount, general). human = wants a human agent. unknown = anything else.",
        `Use values exactly from these lists, or omit. products: ${v.products.join(" | ")}. colors: ${v.colors.join(" | ")}. sizes: ${v.sizes.join(" | ")}. topics: ${v.topics.join(" | ")}. attributes: ${JSON.stringify(v.attributes)}.`,
        i.clarifyProduct ? `The assistant just asked the customer to choose color/size of «${i.clarifyProduct}»; a short answer like «کرم L» refers to it.` : "",
        "Never invent products or values. Persian digits are fine for orderCode; return ASCII digits.",
      ].join("\n");
      const r = await chat([{ role: "system", content: sys }, { role: "user", content: i.text }], true, signal);
      const json = r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1);
      const parsed = understandingSchema.parse(JSON.parse(json));
      // Keep only values that exist in the catalog vocabulary.
      const pick = (x: string | null | undefined, list: string[]) => (x && list.includes(x) ? x : undefined);
      const attributes = Object.fromEntries(Object.entries(parsed.attributes ?? {}).map(([k, vals]) => [k, vals.filter((x) => v.attributes[k]?.includes(x))]).filter(([k, vals]) => v.attributes[k as string] && vals.length));
      const u: Understanding = {
        intent: parsed.intent,
        product: pick(parsed.product, v.products) ?? (parsed.intent === "stock" ? i.clarifyProduct ?? undefined : undefined),
        color: pick(parsed.color, v.colors),
        size: pick(parsed.size, v.sizes),
        orderCode: parsed.orderCode?.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))) ?? undefined,
        topic: pick(parsed.topic, v.topics),
        attributes,
      };
      return { value: mergeWithRules(u, understandByRules(i.text, v, { clarifyProduct: i.clarifyProduct }), i.clarifyProduct), usage: r.usage, cost: r.cost, durationMs: r.durationMs };
    },
    async compose(i, signal) {
      const tone = i.tone === "casual" ? "گرم و صمیمی ولی مؤدب" : "رسمی و مؤدب";
      const sys = `تو دستیار پشتیبانی یک فروشگاه آنلاین هستی. فقط «اطلاعات تأییدشده» را به فارسی روان، کوتاه و با لحن ${tone} برای پاسخ به سؤال مشتری بازنویسی کن. هیچ عدد، قول، موجودی یا اطلاعاتی بیرون از آن اضافه نکن. اگر چیزی در اطلاعات نیست، درباره‌اش چیزی نگو.${i.toneNote ? ` یادداشت لحن: ${i.toneNote}` : ""}`;
      const r = await chat([{ role: "system", content: sys }, { role: "user", content: `سؤال مشتری: ${i.question}\n\nاطلاعات تأییدشده:\n${i.facts}` }], false, signal);
      return { value: r.text.trim(), usage: r.usage, cost: r.cost, durationMs: r.durationMs };
    },
    async summarize(i, signal) {
      const r = await chat([{ role: "system", content: "خلاصه‌ای حداکثر سه‌خطی و بی‌طرف از این گفت‌وگو برای پشتیبان فروشگاه بنویس: مشتری چه می‌خواهد و دستیار چه کرده است." }, { role: "user", content: i.transcript.slice(-4000) }], false, signal);
      return { value: r.text.trim().slice(0, 600), usage: r.usage, cost: r.cost, durationMs: r.durationMs };
    },
  };
}
