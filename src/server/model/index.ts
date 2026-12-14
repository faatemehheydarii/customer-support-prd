import "server-only";
import { z } from "zod";
import type { ImageReading, ModelPort, ModelResult } from "@/ports/model";
import { understandShop } from "@/domain/shop/understand";
import type { Needs, ShopUnderstanding, ShopVocabulary } from "@/domain/shop/types";

// MODEL_PROVIDER=fake (default without a key) or openai-compatible (Liara AI, AvalAI).
export function getModel(): ModelPort {
  const key = process.env.MODEL_API_KEY;
  if (process.env.MODEL_PROVIDER === "fake" || !key || !process.env.MODEL_BASE_URL) return fake;
  return openAiCompatible(process.env.MODEL_BASE_URL, key, process.env.MODEL_NAME ?? "openai/gpt-4.1-mini");
}

const ok = <T,>(value: T, started: number): ModelResult<T> => ({ value, usage: null, cost: null, durationMs: Date.now() - started });

const fake: ModelPort = {
  name: "fake",
  async compose(i) {
    return ok(i.facts, Date.now());
  },
  async summarize(i) {
    const last = i.transcript.split("\n").filter((l) => l.startsWith("مشتری:")).slice(-2).join(" ");
    return ok(`آخرین پیام‌های مشتری: ${last.replace(/مشتری:\s*/g, "")}`.slice(0, 400), Date.now());
  },
  async understandShop(i) {
    return ok(understandShop(i.text, i.vocabulary), Date.now());
  },
  async readImage() {
    return ok<ImageReading>({ colors: [] }, Date.now());
  },
};

const shopSchema = z.object({
  intent: z.enum(["shop", "more", "feedback", "compare", "support", "store_info", "order", "human", "knowledge", "unknown"]),
  category: z.string().nullish(),
  budgetMax: z.number().nullish(),
  budgetMin: z.number().nullish(),
  brandIn: z.array(z.string()).nullish(),
  brandOut: z.array(z.string()).nullish(),
  maxWidth: z.number().nullish(),
  priority: z.enum(["price", "quality", "energy", "quiet"]).nullish(),
  style: z.string().nullish(),
  colors: z.array(z.string()).nullish(),
  feedback: z.enum(["cheaper", "better", "other_brand", "other_design"]).nullish(),
});

/** Rules win for explicit cues and exact values; the model fills what the rules missed (v3). */
function mergeShop(m: z.infer<typeof shopSchema>, r: ShopUnderstanding, v: ShopVocabulary): ShopUnderstanding {
  const strict: ShopUnderstanding["intent"][] = ["human", "order", "bundle", "more", "feedback", "compare", "store_info", "support"];
  const intent = strict.includes(r.intent) ? r.intent : m.intent !== "unknown" ? m.intent : r.intent;
  const inList = <T,>(x: T | null | undefined, list: T[]) => (x != null && list.includes(x) ? x : undefined);
  const model: Needs = {
    category: inList(m.category ?? undefined, v.categories.map((c) => c.key)),
    budgetMax: m.budgetMax && m.budgetMax > 100_000 ? Math.round(m.budgetMax) : undefined,
    budgetMin: m.budgetMin && m.budgetMin > 100_000 ? Math.round(m.budgetMin) : undefined,
    brandIn: m.brandIn?.filter((b) => v.brands.includes(b)),
    brandOut: m.brandOut?.filter((b) => v.brands.includes(b)),
    maxWidth: m.maxWidth && m.maxWidth > 20 && m.maxWidth < 300 ? Math.round(m.maxWidth) : undefined,
    priority: m.priority ?? undefined,
    style: inList(m.style ?? undefined, v.styles),
    colors: m.colors?.filter((c) => v.colors.includes(c)),
  };
  const needs: Needs = { ...r.needs };
  for (const [k, val] of Object.entries(model)) {
    if (val === undefined || (Array.isArray(val) && !val.length)) continue;
    if ((needs as Record<string, unknown>)[k] === undefined) (needs as Record<string, unknown>)[k] = val;
  }
  return { ...r, intent, needs, feedback: r.feedback ?? m.feedback ?? undefined };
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
    async compose(i, signal) {
      const tone = i.tone === "casual" ? "گرم و صمیمی ولی مؤدب" : "رسمی و مؤدب";
      const sys = `تو دستیار خرید و پشتیبانی لوازم خانگی هستی. فقط «اطلاعات تأییدشده» را به فارسی روان، کوتاه و با لحن ${tone} برای پاسخ به سؤال مشتری بازنویسی کن. هیچ عدد، قول، موجودی یا اطلاعاتی بیرون از آن اضافه نکن. اگر چیزی در اطلاعات نیست، درباره‌اش چیزی نگو.${i.toneNote ? ` یادداشت لحن: ${i.toneNote}` : ""}`;
      const r = await chat([{ role: "system", content: sys }, { role: "user", content: `سؤال مشتری: ${i.question}\n\nاطلاعات تأییدشده:\n${i.facts}` }], false, signal);
      return { value: r.text.trim(), usage: r.usage, cost: r.cost, durationMs: r.durationMs };
    },
    async understandShop(i, signal) {
      const v = i.vocabulary;
      const sys = [
        "You read one message from a customer of a Persian home-appliance shopping and support assistant. Reply with JSON only.",
        'Schema: {"intent": "shop|more|feedback|compare|support|store_info|order|human|knowledge|unknown", "category"?: string, "budgetMax"?: number, "budgetMin"?: number, "brandIn"?: string[], "brandOut"?: string[], "maxWidth"?: number, "priority"?: "price|quality|energy|quiet", "style"?: string, "colors"?: string[], "feedback"?: "cheaper|better|other_brand|other_design"}',
        "shop = wants to buy or get suggestions. more = wants more suggestions. feedback = cheaper / better quality / other brand / different design than shown. compare = compare products. support = how to use, a problem, cleaning, warranty of a product. store_info = a store's shipping, returns, payment, branch or address. order = order tracking. human = wants a human. knowledge = general question about this service.",
        "budget values in toman (e.g. «۶۰ میلیون» = 60000000). maxWidth in cm. Only include what the customer actually said in this message.",
        `Use values exactly from these lists, or omit. categories: ${v.categories.map((c) => `${c.key}=${c.label}`).join(" | ")}. brands: ${v.brands.join(" | ")}. styles: ${v.styles.join(" | ")}. colors: ${v.colors.join(" | ")}.`,
        i.context ? `Conversation context: ${i.context}` : "",
      ].join("\n");
      const r = await chat([{ role: "system", content: sys }, { role: "user", content: i.text }], true, signal);
      const json = r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1);
      const parsed = shopSchema.parse(JSON.parse(json));
      return { value: mergeShop(parsed, understandShop(i.text, v), v), usage: r.usage, cost: r.cost, durationMs: r.durationMs };
    },
    async readImage(i, signal) {
      const v = i.vocabulary;
      const sys = [
        "You look at a photo a customer sent to a home-appliance shopping assistant to explain their taste or need. Reply with JSON only.",
        'Schema: {"category"?: string, "style"?: string, "colors": string[], "material"?: string, "form"?: string, "confidence": "high|low"}',
        `category from: ${v.categories.map((c) => c.key).join(" | ")}. style from: ${v.styles.join(" | ")}. colors from: ${v.colors.join(" | ")}. material and form: short Persian words.`,
        "If the photo shows a person's face, an ID card or a document, return {\"colors\": [], \"confidence\": \"low\"}. Omit anything you are not sure about.",
      ].join("\n");
      const started = Date.now();
      const res = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model, temperature: 0.1, response_format: { type: "json_object" },
          messages: [{ role: "system", content: sys }, { role: "user", content: [{ type: "image_url", image_url: { url: `data:${i.mime};base64,${i.image.toString("base64")}` } }] }],
        }),
        signal,
      });
      if (!res.ok) throw new Error(`model http ${res.status}`);
      const data = await res.json();
      const text: string = data?.choices?.[0]?.message?.content ?? "{}";
      const p = z.object({ category: z.string().nullish(), style: z.string().nullish(), colors: z.array(z.string()).nullish(), material: z.string().nullish(), form: z.string().nullish(), confidence: z.string().nullish() })
        .parse(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
      const value: ImageReading = p.confidence === "low" ? { colors: [] } : {
        category: v.categories.some((c) => c.key === p.category) ? p.category! : undefined,
        style: p.style && v.styles.includes(p.style) ? p.style : undefined,
        colors: (p.colors ?? []).filter((c) => v.colors.includes(c)).slice(0, 3),
        material: p.material?.slice(0, 30) || undefined,
        form: p.form?.slice(0, 30) || undefined,
      };
      const cost = typeof data?.usage?.total_cost_toman === "number" ? data.usage.total_cost_toman : null;
      return { value, usage: data?.usage ?? null, cost, durationMs: Date.now() - started };
    },
    async summarize(i, signal) {
      const r = await chat([{ role: "system", content: "خلاصه‌ای حداکثر سه‌خطی و بی‌طرف از این گفت‌وگو برای پشتیبان بنویس: مشتری دنبال چه وسیله‌ای است یا چه مشکلی دارد، کدام محصول و فروشگاه مطرح است، و دستیار چه کرده است." }, { role: "user", content: i.transcript.slice(-4000) }], false, signal);
      return { value: r.text.trim().slice(0, 600), usage: r.usage, cost: r.cost, durationMs: r.durationMs };
    },
  };
}
