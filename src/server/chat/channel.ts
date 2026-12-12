import "server-only";
import { resolveChannel } from "@/server/shop/data";
import { logEvent } from "./events";

/** Widget key from the query string or body; unknown/off widget → 404 and a security event (FR-35). */
export async function channelOr404(widget: string | null | undefined) {
  const channel = await resolveChannel(widget);
  if (!channel) {
    await logEvent("EV-36", { payload: { kind: "widget_rejected" } });
    return { error: new Response(null, { status: 404 }) } as const;
  }
  return { channel } as const;
}
