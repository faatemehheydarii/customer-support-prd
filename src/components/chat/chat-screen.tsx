"use client";
import { Loader2Icon, ShoppingBagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatHeader } from "./chat-header";
import { StatusBar } from "./status-bar";
import { MessageList } from "./message-list";
import { ActionArea } from "./action-area";
import { Composer } from "./composer";
import { QuickTopics } from "./quick-topics";
import { lastActionIndex, useConversation } from "./use-conversation";
import { T } from "./texts";

// SCR-01 chat page (PRD-05a). Mobile: header and composer fixed, messages scroll.
// Desktop: a card column of limited width centered on a light background (DEC-272).
export function ChatScreen() {
  const c = useConversation();
  const { view } = c;
  const actionIdx = lastActionIndex(view.messages);
  const firstAssistant = view.messages.findIndex((m) => m.sender === "assistant");

  return (
    <div className="flex h-dvh justify-center bg-background md:py-6">
      <div className="flex h-full w-full max-w-2xl flex-col overflow-hidden bg-background md:rounded-xl md:border md:shadow-md">
        <ChatHeader storeName={view.storeName} state={view.state} onHuman={c.requestHuman} />
        <StatusBar state={view.state} supportName={view.supportName} />
        {view.state !== "loading" && view.state !== "load_error" && <QuickTopics onSend={(t) => c.send(t)} disabled={view.state === "H5"} />}

        {view.state === "loading" ? (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            <Loader2Icon className="size-6 animate-spin" aria-label="در حال بارگذاری" />
          </div>
        ) : view.state === "load_error" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-body">{T.loadError}</p>
            <Button variant="outline" onClick={c.reload}>
              {T.loadRetry}
            </Button>
          </div>
        ) : (
          <MessageList
            messages={view.messages}
            typing={view.typing}
            onResend={c.resend}
            top={firstAssistant === 0 ? <WelcomeBlock storeName={view.storeName} /> : null}
            renderAfter={(m, i) => {
              if (!m.action) return null;
              if (m.action.kind === "starters") return null; // now the fixed QuickTopics bar (DEC-350)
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

        {view.state !== "loading" && view.state !== "load_error" && <Composer onSend={(t) => c.send(t)} sendDisabled={view.state === "H5"} />}
      </div>
    </div>
  );
}

export function WelcomeBlock({ storeName }: { storeName: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-sidebar text-sidebar-foreground" aria-hidden>
        <ShoppingBagIcon className="size-7" />
      </span>
      <span className="text-title font-semibold">{storeName}</span>
      <span className="text-caption text-muted-foreground">{T.welcomeSubtitle}</span>
    </div>
  );
}
