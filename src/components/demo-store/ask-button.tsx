"use client";
import { MessageCircleQuestionIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** «درباره همین محصول بپرسید» — opens the store widget with the product as the first question (PRD-05e §5e.1). */
export function AskAboutProduct({ name }: { name: string }) {
  return (
    <Button
      variant="outline"
      onClick={() => (window as unknown as { storeAssistant?: { open: (q: string) => void } }).storeAssistant?.open(`درباره «${name}» سؤال دارم`)}
    >
      <MessageCircleQuestionIcon />درباره همین محصول بپرسید
    </Button>
  );
}
