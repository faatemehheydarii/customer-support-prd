import "server-only";
import { agent, type Answer, type Msg } from "@/server/jooya/agent";

// One Bale chat turn: the same agent as the web app, answered as plain text with links. A short memory per chat
// (last few messages, in this server's memory only) lets follow-up forms work; nothing is written to disk.
const memory = new Map<number, { at: number; msgs: Msg[] }>();
const AREA = { name: "ونک", lat: 35.7575, lng: 51.41 };
const fa = (n: number) => n.toLocaleString("fa-IR");

import { bundleText } from "@/server/jooya/bundle-text";

export function asBaleText(a: Answer): string {
  switch (a.kind) {
    case "message": return a.text;
    case "poem": return `${a.title}\n\n${a.couplets.join("\n")}\n\n${a.url}`;
    case "form": return `${a.title}\n${a.fields.map((f) => `• ${f.label}${f.type === "choice" ? `: ${f.groups.flatMap((g) => g.options).slice(0, 8).join("، ")}` : ""}`).join("\n")}\n\nجوابش را در یک پیام بنویسید.`;
    case "listing": return `${a.title}\n\nعنوان: ${a.adTitle}\n\n${a.adText}\n\nثبت در دیوار: ${a.postUrl}`;
    case "plan": return [a.title, ...a.parts.map((p) => `\n${p.title}\n${p.items.map((i) => `• ${i.title}${i.price ? ` — ${fa(i.price)} تومان` : ""}${i.url ? `\n  ${i.url}` : ""}`).join("\n") || "• چیزی پیدا نشد"}`)].join("\n");
    case "bundle": return [a.title, ...(a.note ? [a.note] : []), ...a.rows.map((r) => `• ${r.label}: ${r.item ? `${r.item.title} — ${fa(r.item.price ?? 0)} تومان (${r.tag})${r.item.url ? `\n  ${r.item.url}` : ""}` : "—"}`), `\nجمع: ${fa(a.total)} تومان · ${a.left >= 0 ? `باقی‌مانده: ${fa(a.left)}` : `کسری: ${fa(-a.left)}`} تومان`, a.reason].join("\n");
    case "results": {
      const range = a.range ? `\nقیمت پیشنهادی: ${fa(a.range.low)} تا ${fa(a.range.high)} تومان` : "";
      const rows = a.items.slice(0, 6).map((i) => `• ${i.title}${i.price ? ` — ${fa(i.price)} تومان` : ""}${i.why?.length ? ` (${i.why.join("، ")})` : ""}${i.url ? `\n  ${i.url}` : ""}`);
      return `${a.title}${range}\n\n${rows.join("\n") || "می‌توانید دقیق‌تر بپرسید."}`;
    }
  }
}

export async function baleTurn(chat: number, text: string): Promise<string> {
  if (/^\/start/.test(text)) { memory.delete(chat); return "سلام! من جویا هستم. نیازتان را بنویسید؛ مثلاً «کفش پیاده‌روی زنانه تا ۵ میلیون» یا «یخچالم رو می‌خوام بفروشم»."; }
  const now = Date.now();
  for (const [k, v] of memory) if (now - v.at > 30 * 60_000) memory.delete(k);
  const msgs = [...(memory.get(chat)?.msgs ?? []), { role: "user" as const, text: text.slice(0, 1500) }].slice(-8);
  const a = await agent(msgs, AREA).catch(() => null);
  if (!a) return "الان جواب نگرفتم. کمی بعد دوباره بپرسید.";
  const tag = a.kind === "bundle" ? bundleText(a) : a.kind === "form" ? `[form:${a.topic}] ${a.title}` : a.kind === "results" ? `${a.chips.includes("دیوار") ? "[sell]" : "[results]"} ${a.title}` : a.kind;
  memory.set(chat, { at: now, msgs: [...msgs, { role: "assistant", text: tag }] });
  return asBaleText(a).slice(0, 3900);
}
