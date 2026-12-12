"use client";

import { useId, useState, useTransition } from "react";
import { saveAssistantReview } from "@/app/admin/review-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { MockAdminConversationMessage } from "@/mocks/admin";

const choices = {
  correct: "پاسخ درست بود",
  incorrect: "پاسخ نادرست بود",
  should_handoff: "باید به پشتیبان می‌رسید",
} as const;

export function AssistantReview({ conversationId, message, fromBotList }: {
  conversationId: string;
  message: MockAdminConversationMessage;
  fromBotList: boolean;
}) {
  const name = useId();
  const [mark, setMark] = useState<keyof typeof choices | undefined>(message.review?.mark);
  const [correction, setCorrection] = useState(message.review?.correctAnswer ?? "");
  const [notice, setNotice] = useState<{ error: boolean; text: string }>();
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mark) return;
    setNotice(undefined);
    startTransition(async () => {
      try {
        const result = await saveAssistantReview({
          conversationId,
          messageId: message.id,
          mark,
          correctAnswer: mark === "incorrect" ? correction : undefined,
          location: fromBotList ? "bot_list" : "conversation_view",
        });
        setNotice(result.ok ? { error: false, text: "بازبینی ثبت شد." } : { error: true, text: result.error });
      } catch {
        setNotice({ error: true, text: "بازبینی ذخیره نشد. دوباره تلاش کنید." });
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-2 border-t pt-2">
      <fieldset disabled={pending} className="space-y-2">
        <legend className="text-label">بازبینی</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {Object.entries(choices).map(([value, label]) => (
            <label key={value} className="flex items-center gap-1 text-caption">
              <input type="radio" name={name} value={value} checked={mark === value}
                onChange={() => { setMark(value as keyof typeof choices); setNotice(undefined); }} />
              {label}
            </label>
          ))}
        </div>
        {mark === "incorrect" && (
          <label className="block text-caption">
            پاسخ درست (اختیاری)
            <Textarea value={correction} maxLength={2000} onChange={(event) => { setCorrection(event.target.value); setNotice(undefined); }} />
          </label>
        )}
        <Button type="submit" size="sm" variant="outline" disabled={!mark || pending}>ثبت بازبینی</Button>
      </fieldset>
      {notice && <p role={notice.error ? "alert" : "status"} className={notice.error ? "text-caption text-destructive" : "text-caption"}>{notice.text}</p>}
    </form>
  );
}
