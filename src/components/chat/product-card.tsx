import { ShirtIcon } from "lucide-react";
import { faPrice } from "@/lib/format";
import type { ProductCard as Card } from "@/contracts/chat";

// Product card inside an assistant message (DEC-339). No buy/cart action (DEC-322), no stock count (DEC-80).
export function ProductCard({ card }: { card: Card }) {
  return (
    <div className="flex gap-3 rounded-md border bg-card p-2">
      <div className="flex h-[76px] w-[60px] shrink-0 items-center justify-center overflow-hidden rounded-sm bg-muted text-muted-foreground">
        {card.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={card.imageUrl} alt={card.name} className="size-full object-cover" />
        ) : (
          <ShirtIcon className="size-6" aria-hidden />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-label font-medium">
          {card.name}
          {card.variantLabel && <span className="text-muted-foreground"> · {card.variantLabel}</span>}
        </span>
        {card.price != null && <span className="text-caption tabular-nums">{faPrice(card.price)}</span>}
        {card.line.kind === "reason" ? (
          <span className="text-caption text-muted-foreground">{card.line.text}</span>
        ) : (
          <span className="w-fit rounded-sm bg-secondary px-2 py-0.5 text-caption text-secondary-foreground">{card.line.text}</span>
        )}
      </div>
    </div>
  );
}
