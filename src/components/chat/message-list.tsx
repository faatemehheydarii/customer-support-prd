"use client";
import { Fragment, useEffect, useRef } from "react";
import { ShoppingBagIcon, UserRoundIcon, AlertCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/contracts/chat";
import { ProductCard } from "./product-card";
import { T } from "./texts";

function CustomerBubble({ m, onResend }: { m: ChatMessage; onResend: (m: ChatMessage) => void }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-xl rounded-ss-sm bg-primary px-4 py-2 text-body-lg text-primary-foreground", m.delivery === "sending" && "opacity-70")}>
        {m.body}
      </div>
      {m.delivery === "failed" && (
        <div className="flex items-center gap-2 text-caption text-destructive">
          <AlertCircleIcon className="size-4" aria-hidden />
          {T.sendFailed}
          <button className="font-medium underline" onClick={() => onResend(m)}>
            {T.resend}
          </button>
        </div>
      )}
    </div>
  );
}

function AgentBubble({ m }: { m: ChatMessage }) {
  const support = m.sender === "support";
  return (
    <div className="flex items-end justify-end gap-2">
      <div className="flex max-w-[85%] flex-col items-end gap-1">
        <div className={cn("flex w-full flex-col gap-2 whitespace-pre-wrap rounded-xl rounded-ee-sm border px-4 py-2 text-body-lg", support ? "border-secondary bg-secondary text-secondary-foreground" : "bg-card")}>
          <span>{m.body}</span>
          {m.cards && m.cards.length > 0 && (
            <div className="flex flex-col gap-2">
              {m.cards.map((c) => (
                <ProductCard key={c.productId + (c.variantLabel ?? "")} card={c} />
              ))}
            </div>
          )}
          {m.afterCards && <span>{m.afterCards}</span>}
        </div>
        <span className="text-caption text-muted-foreground">{support ? T.supportLabel(m.supportName ?? "") : "دستیار"}</span>
      </div>
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", support ? "bg-secondary text-secondary-foreground" : "bg-sidebar text-sidebar-foreground")} aria-hidden>
        {support ? <UserRoundIcon className="size-4" /> : <ShoppingBagIcon className="size-4" />}
      </span>
    </div>
  );
}

type ListProps = {
  messages: ChatMessage[];
  typing: boolean;
  onResend: (m: ChatMessage) => void;
  top?: React.ReactNode;
  renderAfter?: (m: ChatMessage, index: number) => React.ReactNode;
};

export function MessageList({ messages, typing, onResend, top, renderAfter }: ListProps) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, typing]);
  return (
    // The scrollbar sits on the right like the rest of the Persian page: the scroll box is LTR,
    // its content RTL (owner feedback, Dec 4).
    <div className="min-h-0 flex-1 overflow-y-auto [direction:ltr]">
    <div className="flex flex-col gap-3 px-4 py-4 [direction:rtl]" aria-live="polite">
      {top}
      {messages.map((m, i) => (
        <Fragment key={m.id}>
          {m.sender === "customer" ? (
            <CustomerBubble m={m} onResend={onResend} />
          ) : m.sender === "system" ? (
            <p className="mx-auto max-w-[90%] rounded-full bg-muted px-3 py-1 text-center text-caption text-muted-foreground">{m.body}</p>
          ) : (
            <AgentBubble m={m} />
          )}
          {renderAfter?.(m, i)}
        </Fragment>
      ))}
      {typing && (
        <div className="flex justify-end">
          <span className="animate-pulse rounded-xl border bg-card px-4 py-2 text-caption text-muted-foreground">{T.typing}</span>
        </div>
      )}
      <div ref={end} />
    </div>
    </div>
  );
}
