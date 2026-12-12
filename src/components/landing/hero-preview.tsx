import { CheckIcon, StoreIcon } from "lucide-react";

// The hero's right side: what the user gets back, drawn from a real catalog product (UI-03 / UX-18).
type P = { name: string; imageUrl: string | null; price: number; store: string };
const million = (n: number) => `${new Intl.NumberFormat("fa-IR").format(Math.round(n / 100_000) / 10)} میلیون`;

export function HeroPreview({ product, ask }: { product: P | null; ask: string }) {
  return (
    <div className="relative w-full max-w-[400px] justify-self-center lg:justify-self-end" aria-hidden>
      {/* the user's own words */}
      <div className="ms-auto mb-4 w-fit max-w-[85%] rounded-3xl rounded-ee-md bg-foreground px-5 py-3 text-body-lg text-background shadow-md">
        {ask}
      </div>
      {/* the assistant's answer: a product card with the facts that matter */}
      <div className="relative rounded-[28px] bg-card p-4 shadow-lg">
        <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-white p-6">
          {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
          {product?.imageUrl ? <img src={product.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" /> : null}
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-title font-bold leading-7">{product?.name ?? "یخچال فریزر"}</span>
            <span className="text-body text-muted-foreground">به اندازه خانواده ۴ نفره و زیر بودجه شما</span>
          </div>
          <span className="shrink-0 font-display text-display leading-none">{product ? million(product.price) : ""}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-caption">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5"><span className="live-dot" />به‌روزشده ۱۸ دقیقه پیش</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5"><StoreIcon className="size-3.5" />ارزان‌ترین از ۳ فروشگاه</span>
        </div>
      </div>
      {/* floating fit badge */}
      <div className="absolute -start-4 top-24 flex items-center gap-2 rounded-full bg-lime px-4 py-2 text-label font-bold shadow-md max-sm:hidden">
        <CheckIcon className="size-4" />۳ از ۳ خواسته شما
      </div>
    </div>
  );
}
