"use client";
import { Fragment, useEffect, useRef } from "react";
import { ShoppingBagIcon, UserRoundIcon, AlertCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/contracts/chat";
import { ProductCard } from "./product-card";
import { T } from "./texts";
import { Thinking } from "./thinking";

function CustomerBubble({ m, onResend }: { m: ChatMessage; onResend: (m: ChatMessage) => void }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-ss-md bg-foreground px-4 py-3 text-body-lg text-background", m.delivery === "sending" && "opacity-70")}>
        {m.imageId ? (
          // eslint-disable-next-line @next/next/no-img-element -- private, short-lived customer image
          <img
            src={m.imageId.startsWith("local:") ? m.imageId.slice(6) : `/api/chat/image/${m.imageId}`}
            alt="تصویر ارسالی شما"
            className="max-h-48 rounded-md bg-background object-contain"
            onError={(e) => { e.currentTarget.replaceWith(Object.assign(document.createElement("span"), { textContent: "تصویر حذف شده است" })); }}
          />
        ) : (
          m.body
        )}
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

// Messenger pattern (Telegram-like): the avatar sits beside the last line of the bubble, the sender's name is inside the bubble on top.
function AgentBubble({ m, block }: { m: ChatMessage; block?: React.ReactNode }) {
  const support = m.sender === "support";
  const name = support ? T.supportLabel(m.supportName ?? "") : "دستیار";
  const label = <span className={cn("block text-[12px] font-semibold leading-5", support ? "text-foreground/70" : "text-lime-deep")}>{name}</span>;
  const bubble = cn("whitespace-pre-wrap rounded-3xl rounded-ee-md px-4 py-3 text-body-lg", support ? "bg-lime text-foreground" : "bg-card shadow-sm");
  return (
    <div className="flex items-end justify-end gap-2.5">
      <div className={cn("flex min-w-0 flex-col gap-3", block ? "w-full md:max-w-[92%]" : "max-w-[85%]")}>
        <div className={cn(bubble, block && "w-fit max-w-full")}>
          {label}
          <span className="mt-1 block">{m.body}</span>
          {!block && m.cards && m.cards.length > 0 && (
            <div className="mt-3 flex flex-col gap-2">
              {m.cards.map((c) => <ProductCard key={c.productId + (c.variantLabel ?? "")} card={c} />)}
            </div>
          )}
          {!block && m.afterCards && <span className="mt-2 block">{m.afterCards}</span>}
        </div>
        {block}
        {block && m.afterCards && <span className={cn(bubble, "w-fit")}>{m.afterCards}</span>}
      </div>
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", support ? "bg-lime text-foreground" : "bg-foreground text-lime")} aria-hidden>
        {support ? <UserRoundIcon className="size-[18px]" /> : <ShoppingBagIcon className="size-[18px]" />}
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
  /** v3 shop block inside the assistant bubble (cards, comparison, image reading). */
  renderBlock?: (m: ChatMessage, index: number) => React.ReactNode;
};

export function MessageList({ messages, typing, onResend, top, renderAfter, renderBlock }: ListProps) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, typing]);
  return (
    // The scrollbar sits on the right like the rest of the Persian page: the scroll box is LTR,
    // its content RTL (owner feedback, Dec 4).
    <div className="relative min-h-0 flex-1 overflow-y-auto [direction:ltr]">
    <div className="flex flex-col gap-5 px-5 pb-6 pt-5 sm:px-8 [direction:rtl]" aria-live="polite">
      {top}
      {messages.map((m, i) => (
        <Fragment key={m.id}>
          {m.sender === "customer" ? (
            <CustomerBubble m={m} onResend={onResend} />
          ) : m.sender === "system" ? (
            <p className="mx-auto max-w-[90%] rounded-full bg-muted px-3 py-1 text-center text-caption text-muted-foreground">{m.body}</p>
          ) : (
            <AgentBubble m={m} block={renderBlock?.(m, i)} />
          )}
          {renderAfter?.(m, i)}
        </Fragment>
      ))}
      {typing && <Thinking />}
      <div ref={end} />
    </div>
    </div>
  );
}
