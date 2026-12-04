import "server-only";
import { db } from "@/server/db/client";
import type { ChatMessage, ChatView, MessageAction, ProductCard } from "@/contracts/chat";
import { T } from "@/components/chat/texts";

// Builds the page view-model from stored rows (PRD-05a). The page never decides rules.
export async function chatView(conversationId: string | null, storeName: string): Promise<ChatView> {
  const welcome: ChatMessage = { id: "welcome", sender: "assistant", body: T.welcome(storeName), createdAt: new Date(0).toISOString(), delivery: "sent", action: { kind: "starters", options: [...T.starters] } };
  if (!conversationId) return { state: "H1", storeName, typing: false, messages: [welcome] };

  const conv = await db.conversation.findUnique({
    where: { id: conversationId },
    include: { owner: { select: { name: true } }, messages: { orderBy: { createdAt: "asc" }, include: { humanSender: { select: { name: true } } } } },
  });
  if (!conv) return { state: "H1", storeName, typing: false, messages: [welcome] };

  const messages: ChatMessage[] = [
    welcome,
    ...conv.messages.map((m) => {
      const meta = (m.sourceRefs ?? {}) as { demo?: boolean; afterCards?: string };
      return {
        id: m.id,
        sender: m.sender,
        body: m.body,
        createdAt: m.createdAt.toISOString(),
        delivery: m.deliveryStatus === "failed" ? "failed" : "sent",
        supportName: m.humanSender?.name ?? undefined,
        demo: meta.demo || undefined,
        cards: (m.cards as ProductCard[] | null) ?? undefined,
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
  return { state, storeName, typing: false, supportName: conv.state === "S4" ? conv.owner?.name ?? undefined : undefined, messages };
}
