// Jooya on Bale (Ava, Dec 17): when BALE_BOT_TOKEN is set, point the bot's webhook at this server once at start.
// The token never leaves the server; the webhook URL carries only a key derived from it.
import { createHash } from "node:crypto";

export const baleKey = (token: string) => createHash("sha256").update(`jooya-bale:${token}`).digest("hex").slice(0, 32);

export async function baleWebhook(log: (m: string) => void) {
  const token = process.env.BALE_BOT_TOKEN, base = process.env.BETTER_AUTH_URL;
  if (!token || !base?.startsWith("https://")) return;
  const url = `${base.replace(/\/$/, "")}/api/bale/webhook?k=${baleKey(token)}`;
  try {
    const r = await fetch(`https://tapi.bale.ai/bot${token}/setWebhook`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }), signal: AbortSignal.timeout(10000) });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; description?: string };
    log(j.ok ? "bale webhook set" : `bale webhook not set: ${j.description ?? r.status}`);
  } catch (e) { log(`bale webhook not set: ${String(e)}`); }
}
