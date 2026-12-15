import Link from "next/link";
import { ShoppingBagIcon, HeadsetIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { T } from "./texts";
import type { ChatStateKey } from "@/contracts/chat";

// R0 header (PRD-05a §5a.2). Human button: active in H1–H4, H8–H10; disabled in H5; hidden in H6/H7 (DEC-130).
export function ChatHeader({ storeName, state, onHuman, onFresh, widget = false }: { storeName: string; state: ChatStateKey; onHuman: () => void; onFresh?: () => void; widget?: boolean }) {
  const hidden = state === "H6" || state === "H7";
  const disabled = state === "H5" || state === "loading";
  return (
    <header className="flex items-center gap-3 bg-sidebar px-4 py-3 text-sidebar-foreground">
      {/* Store icon and name go back to the store (DEC-348). */}
      {/* In the widget the panel sits on the store's own page (PRD-05e), so there is nowhere to go back to. */}
      {widget ? (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-active"><ShoppingBagIcon className="size-5" aria-hidden /></span>
      ) : (
        <Link href="/" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-active hover:opacity-90" aria-label={`بازگشت به ${storeName}`}>
          <ShoppingBagIcon className="size-5" aria-hidden />
        </Link>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {widget ? <span className="truncate text-label font-semibold">{storeName}</span> : <Link href="/" className="truncate text-label font-semibold hover:font-extrabold">{storeName}</Link>}
        <span className="flex min-w-0 items-center gap-2 text-caption text-sidebar-muted-foreground">
          <span className="truncate">{T.headerLabel}</span>
          <Badge className="bg-sidebar-active text-sidebar-foreground max-sm:hidden">{T.demoLabel}</Badge>
        </span>
      </div>
      {onFresh && (
        <Button size="icon" variant="ghost" aria-label="گفت‌وگوی تازه" title="گفت‌وگوی تازه" onClick={onFresh} className="shrink-0 text-sidebar-foreground hover:bg-sidebar-active hover:text-sidebar-foreground">
          <RotateCcwIcon />
        </Button>
      )}
      {!hidden && (
        <Button
          size="sm"
          variant="ghost"
          aria-label={T.humanButton}
          onClick={onHuman}
          disabled={disabled}
          className={cn(
            "border border-sidebar-muted-foreground/60 text-sidebar-foreground hover:bg-sidebar-active hover:text-sidebar-foreground",
            state === "H5" && "border-dashed opacity-60",
          )}
        >
          <HeadsetIcon />
          {/* Short label on narrow screens and in the widget so the subtitle is not covered (Ava, Figma Dec 14). */}
          <span className="max-[480px]:hidden">{T.humanButton}</span>
          <span className="hidden max-[480px]:inline">پشتیبان</span>
        </Button>
      )}
      {/* In the widget the panel closes from its own header, so the floating button never covers «ارسال» (UX-13). */}
      {widget && (
        <Button
          size="icon"
          variant="ghost"
          aria-label="بستن"
          onClick={() => window.parent.postMessage({ type: "storeAssistant:close" }, "*")}
          className="shrink-0 text-sidebar-foreground hover:bg-sidebar-active hover:text-sidebar-foreground"
        >
          <XIcon />
        </Button>
      )}
    </header>
  );
}
