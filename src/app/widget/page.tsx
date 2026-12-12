import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ChatScreen } from "@/components/chat/chat-screen";
import { db } from "@/server/db/client";
import { logEvent } from "@/server/chat/events";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "دستیار فروشگاه", robots: { index: false } };

// SCR-32 widget panel, loaded in an iframe by /widget.js on the host store's site (PRD-05e; EP-11).
// Only declared domains may embed it (FR-35); the same host (our demo store) is always allowed.
export default async function WidgetPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  if (!key || key.length > 64) notFound();
  const store = await db.store.findUnique({ where: { widgetKey: key }, select: { id: true, active: true, widgetEnabled: true, widgetDomains: true } });
  if (!store?.active || !store.widgetEnabled) notFound();
  const h = await headers();
  const own = (h.get("host") ?? "").split(":")[0];
  let parent = "";
  try { parent = new URL(h.get("referer") ?? "").hostname; } catch { /* no referer */ }
  if (parent && parent !== own && !store.widgetDomains.includes(parent)) {
    await logEvent("EV-36", { payload: { kind: "widget_domain_rejected", storeId: store.id, domain: parent } });
    notFound();
  }
  return <ChatScreen widget={key} />;
}
