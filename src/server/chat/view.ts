import "server-only";
import { db } from "@/server/db/client";
import type { ChatMessage, ChatView, MessageAction, ProductCard, ShopBlock } from "@/contracts/chat";
import type { Needs } from "@/domain/shop/types";
import { categoryLabel, type Channel } from "@/server/shop/data";
import { faNumber, faPrice } from "@/lib/format";
import { T } from "@/components/chat/texts";

/** Needs summary labels (PRD-05a §5a.v3 RN). Keys match the needs-edit action. */
function needLabels(n: Needs): ChatView["needs"] {
  const out: ChatView["needs"] = [];
  if (n.bundle) {
    out.push({ key: "bundle", label: "پکیج", value: n.bundle.cats.map(categoryLabel).join("، ") });
    if (n.bundle.budget) out.push({ key: "bundle", label: "بودجه کل", value: faPrice(n.bundle.budget) });
  }
  if (n.category) out.push({ key: "category", label: "وسیله", value: categoryLabel(n.category) });
  if (n.budgetMax) out.push({ key: "budgetMax", label: "حداکثر بودجه", value: faPrice(n.budgetMax) });
  if (n.budgetMin) out.push({ key: "budgetMin", label: "حداقل بودجه", value: faPrice(n.budgetMin) });
  if (n.brandIn?.length) out.push({ key: "brandIn", label: "برند", value: n.brandIn.join("، ") });
  if (n.brandOut?.length) out.push({ key: "brandOut", label: "به‌جز برند", value: n.brandOut.join("، ") });
  if (n.maxWidth) out.push({ key: "maxWidth", label: "حداکثر عرض", value: `${faNumber(n.maxWidth)} سانت` });
  if (n.features?.length) out.push({ key: "features", label: "ویژگی", value: n.features.join("، ") });
  const pr = { price: "قیمت", quality: "کیفیت", energy: "مصرف برق کم", quiet: "کم‌صدا" } as const;
  if (n.priority) out.push({ key: "priority", label: "اولویت", value: pr[n.priority] });
  if (n.qualityFirst) out.push({ key: "qualityFirst", label: "اولویت", value: "کیفیت بالاتر" });
  if (n.style) out.push({ key: "style", label: "سبک", value: n.style });
  if (n.colors?.length) out.push({ key: "colors", label: "رنگ", value: n.colors.join("، ") });
  if (n.excludeStyles?.length) out.push({ key: "excludeStyles", label: "طراحی متفاوت از", value: n.excludeStyles.join("، ") });
  return out;
}

// Builds the page view-model from stored rows (PRD-05a). The page never decides rules.
export async function chatView(conversationId: string | null, channel: Channel): Promise<ChatView> {
  const storeName = channel.kind === "widget" ? channel.store.name : T.productName;
  const welcomeBody = channel.kind === "widget" ? channel.store.widgetWelcome || T.welcome() : T.welcome();
  const welcome: ChatMessage = { id: "welcome", sender: "assistant", body: welcomeBody, createdAt: new Date(0).toISOString(), delivery: "sent" };
  const empty: ChatView = { state: "H1", storeName, typing: false, messages: [welcome], channel: channel.kind, needs: [] };
  if (!conversationId) return empty;

  const conv = await db.conversation.findUnique({
    where: { id: conversationId },
    include: { owner: { select: { name: true } }, needs: true, messages: { orderBy: { createdAt: "asc" }, include: { humanSender: { select: { name: true } } } } },
  });
  if (!conv) return empty;

  const messages: ChatMessage[] = [
    welcome,
    ...conv.messages.map((m) => {
      const meta = (m.sourceRefs ?? {}) as { afterCards?: string; imageId?: string };
      const cards = m.cards as ProductCard[] | ShopBlock | null;
      return {
        id: m.id,
        sender: m.sender,
        body: m.body,
        createdAt: m.createdAt.toISOString(),
        delivery: m.deliveryStatus === "failed" ? "failed" : "sent",
        supportName: m.humanSender?.name ?? undefined,
        cards: Array.isArray(cards) ? cards : undefined,
        shop: cards && !Array.isArray(cards) ? cards : undefined,
        imageId: meta.imageId,
        afterCards: meta.afterCards,
        action: (m.actions as MessageAction | null) ?? undefined,
      } satisfies ChatMessage;
    }),
  ];

  const last = [...messages].reverse().find((m) => m.sender !== "customer");
  let state: ChatView["state"];
  switch (conv.state) {
    case "S3": state = "H6"; break;
    case "S4": state = "H7"; break;
    case "S5": case "S6": state = "H8"; break;
    case "S2": state = conv.waitType === "clarify" ? "H4" : "H3"; break;
    default:
      if (last?.action?.kind === "retry_handoff") state = "H10";
      else if (last?.body === T.serviceError) state = "H9";
      else state = conv.messages.some((m) => m.sender === "customer") ? "H2" : "H1";
  }
  return {
    state, storeName, typing: false, messages, channel: channel.kind,
    supportName: conv.state === "S4" ? conv.owner?.name ?? undefined : undefined,
    needs: needLabels((conv.needs?.criteria ?? {}) as Needs),
  };
}
