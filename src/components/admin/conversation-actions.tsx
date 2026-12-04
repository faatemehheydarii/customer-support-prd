"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  UNCONFIRMED_CLOSE_REASONS,
  type ConversationState,
  type ReferralReason,
} from "@/contracts/enums";
import {
  closeAdminConversation,
  handBackToAssistant,
  replyToConversation,
  takeOverAdminConversation,
  type AdminConversationActionResult,
} from "@/app/admin/conversation-actions";
import type { MockAdminAssignee } from "@/mocks/admin";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type ConversationActionsProps = {
  conversationId: string;
  state: ConversationState;
  assignee?: MockAdminAssignee;
  referralReason: ReferralReason;
  assistantPaused: boolean;
};

type DialogState = "resolved" | "unconfirmed" | "hand-back" | null;
type UnconfirmedReason = keyof typeof UNCONFIRMED_CLOSE_REASONS;

function isUnconfirmedReason(value: string): value is UnconfirmedReason {
  return Object.hasOwn(UNCONFIRMED_CLOSE_REASONS, value);
}

export function ConversationActions({
  conversationId,
  state,
  assignee,
  referralReason,
  assistantPaused,
}: ConversationActionsProps) {
  const router = useRouter();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [feedback, setFeedback] = useState<AdminConversationActionResult | null>(null);
  const [reply, setReply] = useState("");
  const [resolutionNote, setResolutionNote] = useState("");
  const [unconfirmedReason, setUnconfirmedReason] = useState<UnconfirmedReason | "">("");
  const [unconfirmedNote, setUnconfirmedNote] = useState("");
  const [isPending, startTransition] = useTransition();

  const isOwner = state === "S4" && assignee?.isCurrentUser === true;
  const isReopened = referralReason === "reopened";

  function runAction(action: () => Promise<AdminConversationActionResult>, onSuccess?: () => void) {
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await action();
        setFeedback(result);
        if (result.ok) {
          onSuccess?.();
        }
        router.refresh();
      } catch (error) {
        console.error("Admin conversation action request failed.", error instanceof Error ? error.name : "unknown");
        setFeedback({ ok: false, error: "عملیات انجام نشد. دوباره تلاش کنید." });
      }
    });
  }

  function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runAction(
      () => replyToConversation(conversationId, reply),
      () => setReply(""),
    );
  }

  function submitResolvedClose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runAction(
      () => closeAdminConversation({ conversationId, resolution: "resolved", note: resolutionNote }),
      () => {
        setDialog(null);
        setResolutionNote("");
      },
    );
  }

  function submitUnconfirmedClose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!unconfirmedReason) {
      setFeedback({ ok: false, error: "دلیل بستن را انتخاب کنید." });
      return;
    }
    runAction(
      () => closeAdminConversation({
        conversationId,
        resolution: "unconfirmed",
        reason: unconfirmedReason,
        note: unconfirmedNote,
      }),
      () => {
        setDialog(null);
        setUnconfirmedReason("");
        setUnconfirmedNote("");
      },
    );
  }

  if (state === "S3") {
    return (
      <div className="mb-5 space-y-3">
        <Button type="button" disabled={isPending} onClick={() => runAction(() => takeOverAdminConversation(conversationId))}>
          تحویل می‌گیرم
        </Button>
        {feedback && (!feedback.ok || feedback.message) && (
          <Alert variant={feedback.ok ? "success" : "destructive"}>{feedback.ok ? feedback.message : feedback.error}</Alert>
        )}
      </div>
    );
  }

  if (state !== "S4") return null;

  if (!isOwner) {
    return (
      <div className="mb-5 space-y-3">
        <p className="rounded-md bg-muted px-3 py-2 text-body" role="status">
          این گفت‌وگو را {assignee?.name ?? "ادمین دیگری"} تحویل گرفته است.
        </p>
        {feedback && (!feedback.ok || feedback.message) && (
          <Alert variant={feedback.ok ? "success" : "destructive"}>{feedback.ok ? feedback.message : feedback.error}</Alert>
        )}
      </div>
    );
  }

  return (
    <div className="mb-5 space-y-3">
      <form className="space-y-2 rounded-md border p-3" onSubmit={submitReply}>
        <label htmlFor="admin-reply" className="text-label font-medium">پاسخ به مشتری</label>
        <Textarea
          id="admin-reply"
          value={reply}
          maxLength={2000}
          onChange={(event) => setReply(event.target.value)}
          placeholder="پاسخ خود را بنویسید"
          aria-label="پاسخ به مشتری"
          disabled={isPending}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-caption text-muted-foreground">{reply.length} از ۲۰۰۰ نویسه</span>
          <Button type="submit" disabled={isPending || !reply.trim() || reply.length > 2000}>ارسال</Button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" disabled={isPending || isReopened}>بستن مکالمه…</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => setDialog("resolved")}>بستن — حل شد</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setDialog("unconfirmed")}>بستن بدون تأیید</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button type="button" variant="outline" disabled={isPending || assistantPaused} onClick={() => setDialog("hand-back")}>
          واگذاری به دستیار
        </Button>
      </div>

      {isReopened && (
        <p className="text-caption text-muted-foreground" role="status">
          بستن این مکالمهٔ بازگشایی‌شده تا زمان پشتیبانی از ثبت برچسب نتیجه در دسترس نیست.
        </p>
      )}
      {assistantPaused && (
        <p className="text-caption text-muted-foreground" role="status">
          پاسخ خودکار متوقف است؛ نمی‌توان گفت‌وگو را به دستیار سپرد.
        </p>
      )}
      {feedback && (!feedback.ok || feedback.message) && (
        <Alert variant={feedback.ok ? "success" : "destructive"}>{feedback.ok ? feedback.message : feedback.error}</Alert>
      )}

      <Dialog open={dialog === "resolved"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>بستن — حل شد</DialogTitle>
            <DialogDescription>چه کاری انجام شد؟ (کوتاه)</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={submitResolvedClose}>
            <Textarea
              value={resolutionNote}
              maxLength={500}
              onChange={(event) => setResolutionNote(event.target.value)}
              placeholder="چه کاری انجام شد؟ (کوتاه)"
              aria-label="یادداشت نتیجه"
              required
              disabled={isPending}
            />
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="outline">انصراف</Button></DialogClose>
              <Button type="submit" disabled={isPending || !resolutionNote.trim()}>بستن — حل شد</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "unconfirmed"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>بستن بدون تأیید</DialogTitle>
            <DialogDescription>دلیل بستن را انتخاب کنید.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={submitUnconfirmedClose}>
            <Select
              value={unconfirmedReason}
              onValueChange={(value) => {
                if (isUnconfirmedReason(value)) setUnconfirmedReason(value);
              }}
            >
              <SelectTrigger aria-label="دلیل بستن">
                <SelectValue placeholder="انتخاب دلیل" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(UNCONFIRMED_CLOSE_REASONS).map(([reason, label]) => (
                  <SelectItem key={reason} value={reason}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {unconfirmedReason === "other" && (
              <Textarea
                value={unconfirmedNote}
                maxLength={500}
                onChange={(event) => setUnconfirmedNote(event.target.value)}
                placeholder="یادداشت برای دلیل «دیگر»"
                aria-label="یادداشت دلیل دیگر"
                required
                disabled={isPending}
              />
            )}
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="outline">انصراف</Button></DialogClose>
              <Button
                type="submit"
                disabled={
                  isPending ||
                  !unconfirmedReason ||
                  (unconfirmedReason === "other" && !unconfirmedNote.trim())
                }
              >
                بستن بدون تأیید
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "hand-back"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>واگذاری به دستیار</DialogTitle>
            <DialogDescription>گفت‌وگو به دستیار سپرده می‌شود و از صف بیرون می‌رود.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">انصراف</Button></DialogClose>
            <Button
              type="button"
              disabled={isPending || assistantPaused}
              onClick={() => runAction(
                () => handBackToAssistant(conversationId),
                () => setDialog(null),
              )}
            >
              واگذاری به دستیار
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
