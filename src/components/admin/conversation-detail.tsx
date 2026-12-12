"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight } from "lucide-react";
import {
  OUTCOME_BASES,
  REFERRAL_REASONS,
  REFERRAL_STATUSES,
  REOPEN_LABELS,
  SENDERS,
  TOPICS,
} from "@/contracts/enums";
import { faDateTime, faNumber } from "@/lib/format";
import type {
  MockAdminConversationDetail,
  MockAdminConversationMessage,
  MockAdminQueueItem,
} from "@/mocks/admin";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConversationActions } from "./conversation-actions";
import { ProductCard } from "@/components/chat/product-card";
import { AssistantReview } from "./assistant-review";

type ConversationDetailProps = {
  conversation: MockAdminConversationDetail;
  queueItem: MockAdminQueueItem;
  returnHref?: string;
  assistantPaused: boolean;
  historyLoadState?: "ready" | "error";
};

function hasReferralContext(queueItem: MockAdminQueueItem): boolean {
  return queueItem.hasHumanHistory || queueItem.state === "S3" || queueItem.state === "S4";
}

function Message({ message, conversationId, fromBotList = false }: {
  message: MockAdminConversationMessage;
  conversationId?: string;
  fromBotList?: boolean;
}) {
  if (message.sender === "system") {
    return (
      <li className="rounded-md bg-muted px-4 py-2 text-center text-caption text-muted-foreground">
        <span>{SENDERS.system}: </span>
        <span>{message.body}</span>
        <time className="ms-2" dateTime={message.createdAt}>{faDateTime(message.createdAt)}</time>
      </li>
    );
  }

  return (
    <li className={`flex ${message.sender === "customer" ? "justify-start" : "justify-end"}`}>
      <article className={`max-w-[85%] space-y-1 rounded-xl border px-4 py-3 ${message.sender === "customer" ? "bg-primary/10" : "bg-card"}`}>
        <p className="text-caption font-medium text-muted-foreground">{SENDERS[message.sender]}</p>
        <p className="whitespace-pre-wrap text-body">{message.body}</p>
        {message.cards?.map((card, index) => <ProductCard key={`${card.productId}-${index}`} card={card} />)}
        {message.afterCards && <p className="whitespace-pre-wrap text-body">{message.afterCards}</p>}
        {message.sender === "assistant" && message.source && (
          <div className="flex flex-wrap gap-x-3 text-caption text-muted-foreground">
            <span>منبع: {message.source.title} — نسخه {faNumber(message.source.version)}</span>
            {message.source.templated && <span>پاسخ قالبی</span>}
          </div>
        )}
        <time className="block text-caption text-muted-foreground" dateTime={message.createdAt}>
          {faDateTime(message.createdAt)}
        </time>
        {message.sender === "assistant" && conversationId && (
          <AssistantReview message={message} conversationId={conversationId} fromBotList={fromBotList} />
        )}
      </article>
    </li>
  );
}

function PreviousReferral({ conversation }: { conversation: MockAdminConversationDetail }) {
  const previous = conversation.previousReferral;
  if (!previous) return null;

  return (
    <details className="rounded-md border p-3">
      <summary className="cursor-pointer text-body font-medium text-primary">
        این گفت‌وگو قبلاً یک بار بسته شده بود: {previous.result} در {faDateTime(previous.closedAt)}
      </summary>
      <div className="mt-3 space-y-3">
        <p className="text-caption text-muted-foreground">{previous.referralId}</p>
        <ol className="space-y-2">
          {previous.messages.map((message) => (
            <Message key={message.id} message={message} />
          ))}
        </ol>
      </div>
    </details>
  );
}

function DeliveryBundle({
  conversation,
  queueItem,
}: {
  conversation: MockAdminConversationDetail;
  queueItem: MockAdminQueueItem;
}) {
  const latestCustomerRequest = [...conversation.messages].reverse().find((message) => message.sender === "customer");
  const assistantResponses = conversation.messages.filter((message) => message.sender === "assistant");

  return (
    <aside className="space-y-4" aria-label="خلاصه درخواست">
      <Card>
        <CardHeader>
          <CardTitle>خلاصه درخواست</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {latestCustomerRequest && (
            <section className="space-y-1">
              <h3 className="text-label font-medium">آخرین درخواست مشتری</h3>
              <p className="text-body">{latestCustomerRequest.body}</p>
            </section>
          )}

          <section className="space-y-1">
            <h3 className="text-label font-medium">خلاصه خودکار — برای جزئیات دقیق، تاریخچه را ببینید.</h3>
            <p className="text-body">
              {conversation.summary ?? "خلاصه ساخته نشد؛ تاریخچه کامل را ببینید."}
            </p>
          </section>

          {conversation.topic && (
            <section className="space-y-1">
              <h3 className="text-label font-medium">موضوع</h3>
              <p className="text-body">{TOPICS[conversation.topic]}</p>
            </section>
          )}

          {conversation.relatedVariant && (
            <section className="space-y-1">
              <h3 className="text-label font-medium">گونهٔ مرتبط</h3>
              <p className="text-body">
                {conversation.relatedVariant.productName} · {conversation.relatedVariant.variantName}
              </p>
            </section>
          )}

          {conversation.sampleOrderId && (
            <section className="space-y-1">
              <h3 className="text-label font-medium">سفارش نمونه</h3>
              <p className="text-body">{conversation.sampleOrderId}</p>
            </section>
          )}

          {assistantResponses.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-label font-medium">پاسخ‌های داده‌شده</h3>
              {assistantResponses.map((message) => (
                <div key={message.id} className="rounded-md bg-muted p-3 text-body">
                  {message.body}
                </div>
              ))}
            </section>
          )}

          {hasReferralContext(queueItem) && (
            <section className="space-y-1">
              <h3 className="text-label font-medium">علت ارجاع</h3>
              <p className="text-body">{REFERRAL_REASONS[queueItem.referralReason]}</p>
            </section>
          )}

          {conversation.context && conversation.context.length > 0 && (
            <section className="space-y-1">
              <h3 className="text-label font-medium">زمینه گفت‌وگو</h3>
              <ul className="list-inside list-disc text-body">
                {conversation.context.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          )}

          {conversation.missingInfo.length > 0 && (
            <section className="space-y-1">
              <h3 className="text-label font-medium">اطلاعات ناقص</h3>
              <ul className="list-inside list-disc text-body">
                {conversation.missingInfo.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          )}

          {conversation.assistantActions.length > 0 && (
            <section className="space-y-1">
              <h3 className="text-label font-medium">کارهای دستیار</h3>
              <ul className="list-inside list-disc text-body">
                {conversation.assistantActions.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          )}

          {conversation.suggestedAction && (
            <section className="space-y-1">
              <h3 className="text-label font-medium">اقدام پیشنهادی</h3>
              <p className="text-body">{conversation.suggestedAction}</p>
              <p className="text-caption text-muted-foreground">فقط پیشنهاد است و کاری انجام نمی‌دهد.</p>
            </section>
          )}

          <PreviousReferral conversation={conversation} />
        </CardContent>
      </Card>

      {conversation.closure && (
        <Card>
          <CardHeader><CardTitle>نتیجهٔ مکالمه</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-body">
            <p>{Object.entries(REFERRAL_STATUSES).find(([status]) => status === conversation.closure?.result)?.[1] ?? conversation.closure.result}</p>
            <p>مبنا: {OUTCOME_BASES[conversation.closure.basis]}</p>
            <p>دلیل: {conversation.closure.reason}</p>
            {conversation.closure.reopenLabel && (
              <p>برچسب بازگشایی: {REOPEN_LABELS[conversation.closure.reopenLabel]}</p>
            )}
            <p className="text-caption text-muted-foreground">
              زمان بستن: {faDateTime(conversation.closure.closedAt)}
            </p>
          </CardContent>
        </Card>
      )}
    </aside>
  );
}

export function ConversationDetail({
  conversation,
  queueItem,
  returnHref = "/admin",
  assistantPaused,
  historyLoadState = "ready",
}: ConversationDetailProps) {
  const router = useRouter();
  const orderedMessages = [...conversation.messages].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  return (
    <section className="min-w-0">
      <PageHeader
        title={conversation.conversationId}
        actions={
          <Button asChild variant="outline">
            <Link href={returnHref}>
              <ArrowRight aria-hidden="true" />
              بازگشت
            </Link>
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <StatusBadge state={queueItem.state} />
        {hasReferralContext(queueItem) && (
          <>
            <span className="text-body text-muted-foreground">{REFERRAL_REASONS[queueItem.referralReason]}</span>
            <span className="text-caption text-muted-foreground">{queueItem.referralId}</span>
          </>
        )}
        {queueItem.assignee && (
          <span className="text-caption text-muted-foreground">مسئول: {queueItem.assignee.name}</span>
        )}
      </div>

      <ConversationActions
        conversationId={conversation.conversationId}
        state={queueItem.state}
        assignee={queueItem.assignee}
        referralReason={queueItem.referralReason}
        assistantPaused={assistantPaused}
      />

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <DeliveryBundle conversation={conversation} queueItem={queueItem} />
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>تاریخچهٔ کامل</CardTitle>
          </CardHeader>
          <CardContent>
            {historyLoadState === "error" ? (
              <Alert variant="destructive" className="items-center">
                <AlertCircle aria-hidden="true" />
                <span className="flex-1">تاریخچه بارگذاری نشد. دوباره تلاش کنید.</span>
                <Button type="button" variant="outline" onClick={() => router.refresh()}>
                  تلاش دوباره
                </Button>
              </Alert>
            ) : (
              <ol className="space-y-4" aria-label="تاریخچهٔ گفت‌وگو">
                {orderedMessages.map((message) => (
                  <Message key={message.id} message={message} conversationId={conversation.conversationId}
                    fromBotList={returnHref === "/admin/bot-conversations"} />
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
