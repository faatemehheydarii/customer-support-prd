"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2Icon, ShoppingBagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ChatMessage, ChatView } from "@/contracts/chat";
import { ChatHeader } from "./chat-header";
import { StatusBar } from "./status-bar";
import { MessageList } from "./message-list";
import { ActionArea } from "./action-area";
import { Composer } from "./composer";
import { QuickTopics } from "./quick-topics";
import { ShopActions, ShopProductCard } from "./shop-cards";
import { BundleCard } from "./bundle-card";
import { JooyaBlock } from "./jooya-block";
import { CompareTable, ImageReading, NeedsSummary, StoreBranches } from "./shop-extras";
import { lastActionIndex, useConversation } from "./use-conversation";
import { T } from "./texts";

// SCR-01 v3 web app `/app` and the widget panel (PRD-05a §5a.v3, PRD-05e).
// Desktop app: needs summary beside the conversation; mobile and widget: a folding bar above it.
export function ChatScreen({ widget }: { widget?: string }) {
  const c = useConversation(widget);
  const { view } = c;
  const [picked, setPicked] = useState<string[]>([]);
  const actionIdx = lastActionIndex(view.messages);
  const lastBlockIdx = lastIndex(view.messages, (m) => m.sender === "assistant" && !!m.shop);
  const firstAssistant = view.messages.findIndex((m) => m.sender === "assistant");
  const ready = view.state !== "loading" && view.state !== "load_error";
  const busy = view.state === "H5" || view.typing;
  const isWidget = view.channel === "widget";
  // H6 (waiting for support) keeps the assistant usable (DEC-371); only a human in the chat (H7) locks it.
  const humanOwned = view.state === "H7";

  // ح۲۲: a message written on the landing page (or «درباره همین محصول بپرسید» in the widget) arrives as ?q= and is sent once (PRD-05a §5a.v3; PRD-05e §5e.1).
  const sentQ = useRef(false);
  useEffect(() => {
    if (!ready || sentQ.current) return;
    const url = new URL(window.location.href);
    const q = url.searchParams.get("q")?.trim();
    if (!q) return;
    sentQ.current = true;
    url.searchParams.delete("q");
    window.history.replaceState(null, "", url.pathname + url.search);
    c.send(q.slice(0, 1000));
  }, [ready, c]);

  const needsProps = {
    needs: view.needs,
    disabled: busy || humanOwned,
    onRemove: (key: string) => c.action({ kind: "needs", remove: key }),
    onBudget: (budgetMax: number) => c.action({ kind: "needs", budgetMax }),
    onReset: () => c.action({ kind: "needs", reset: true }),
  };

  const block = (m: ChatMessage, i: number) => {
    const b = m.shop;
    if (!b) return null;
    const active = i === lastBlockIdx && !busy && !humanOwned;
    if (b.kind === "products") {
      return (
        <div className="flex flex-col gap-3 whitespace-normal">
          <div className={isWidget ? "grid gap-3" : "grid gap-3 sm:grid-cols-2"}>
          {b.cards.map((card) => (
            <ShopProductCard
              key={card.productId}
              card={card}
              selected={picked.includes(card.productId)}
              onSelect={(on) => setPicked((p) => (on ? [...p.filter((x) => x !== card.productId), card.productId].slice(-3) : p.filter((x) => x !== card.productId)))}
              onOpen={(store) => c.track(card.productId, store)}
            />
          ))}
          </div>
          {active && <ShopActions more={b.more} active={active} onMore={() => c.action({ kind: "more" })} onFeedback={(value) => c.action({ kind: "feedback", value })} />}
        </div>
      );
    }
    if (b.kind === "compare") return <div className="whitespace-normal"><CompareTable block={b} /></div>;
    if (b.kind === "image") return <ImageReading block={b} active={active} onConfirm={(keep) => c.action({ kind: "image_confirm", imageId: b.imageId, keep })} />;
    if (b.kind === "store") return <StoreBranches block={b} />;
    if (b.kind === "jooya") return <JooyaBlock answer={b.answer} active={i === lastBlockIdx && !busy && !humanOwned} onSay={(t) => c.send(t)} />;
    if (b.kind === "bundle") return <div className="whitespace-normal"><BundleCard block={b} active={active} onOp={(op, category) => c.action({ kind: "bundle", op, category })} onOpen={(id, store) => c.track(id, store)} /></div>;
    return null;
  };

  return (
    <div className={isWidget ? "flex h-dvh bg-background" : "flex h-dvh justify-center bg-background md:p-6"}>
      <div className={isWidget ? "flex h-full w-full overflow-hidden" : "flex h-full w-full max-w-6xl overflow-hidden bg-background md:rounded-[32px] md:shadow-lg md:ring-1 md:ring-foreground/5"}>
        {!isWidget && ready && (
          <aside className="hidden w-80 shrink-0 overflow-y-auto border-e border-foreground/10 bg-secondary/60 lg:block">
            <NeedsSummary {...needsProps} />
          </aside>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <ChatHeader storeName={view.storeName} state={view.state} onHuman={c.requestHuman} onFresh={() => { void fetch("/api/chat/fresh", { method: "POST" }).finally(() => window.location.reload()); }} widget={isWidget} />
          <StatusBar state={view.state} supportName={view.supportName} />
          {ready && (view.needs.length > 0 || isWidget) && (
            <div className={isWidget ? "" : "lg:hidden"}>
              <NeedsSummary {...needsProps} compact />
            </div>
          )}

          {view.state === "loading" ? (
            <div className="flex flex-1 items-center justify-center text-muted-foreground">
              <Loader2Icon className="size-6 animate-spin" aria-label="در حال بارگذاری" />
            </div>
          ) : view.state === "load_error" ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="text-body">{T.loadError}</p>
              <Button variant="outline" onClick={c.reload}>{T.loadRetry}</Button>
            </div>
          ) : (
            <MessageList
              messages={view.messages}
              typing={view.typing}
              onResend={c.resend}
              top={firstAssistant === 0 ? <WelcomeBlock view={view} /> : null}
              renderBlock={block}
              renderAfter={(m, i) => {
                if (!m.action) return null;
                return (
                  <ActionArea
                    action={m.action}
                    active={i === actionIdx && view.state !== "H5"}
                    onConfirm={c.confirm}
                    onSend={(t) => c.send(t)}
                    onHuman={c.requestHuman}
                    onRetryHandoff={c.retryHandoff}
                  />
                );
              }}
            />
          )}

          {ready && picked.length > 0 && (
            <div className="mx-5 mb-2 flex items-center sm:mx-8 justify-between gap-2 rounded-full bg-foreground py-2 pe-2 ps-5 text-background">
              <span className="text-caption">{picked.length === 1 ? "یک محصول دیگر هم برای مقایسه انتخاب کنید." : `${picked.length.toLocaleString("fa-IR")} محصول برای مقایسه`}</span>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" className="text-background hover:bg-background/10 hover:text-background" onClick={() => setPicked([])}>پاک کردن</Button>
                <Button size="sm" className="bg-lime text-foreground hover:bg-lime/85" disabled={picked.length < 2 || busy || humanOwned} onClick={() => { c.action({ kind: "compare", productIds: picked }); setPicked([]); }}>
                  مقایسه ({picked.length.toLocaleString("fa-IR")})
                </Button>
              </div>
            </div>
          )}
          {ready && <QuickTopics onSend={(t) => c.send(t)} disabled={busy} />}
          {ready && <Composer onSend={(t) => c.send(t)} onImage={c.sendImage} sendDisabled={view.state === "H5"} />}
        </div>
      </div>
    </div>
  );
}

function lastIndex<T>(arr: T[], f: (x: T) => boolean) {
  for (let i = arr.length - 1; i >= 0; i--) if (f(arr[i])) return i;
  return -1;
}

export function WelcomeBlock({ view }: { view: ChatView }) {
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-foreground text-lime" aria-hidden>
        <ShoppingBagIcon className="size-8" />
      </span>
      <span className="font-display text-display leading-tight">{view.storeName}</span>
      <span className="text-caption text-muted-foreground">{view.channel === "widget" ? T.headerLabel : T.welcomeSubtitle}</span>
    </div>
  );
}
