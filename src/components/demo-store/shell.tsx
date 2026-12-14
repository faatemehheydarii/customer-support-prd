import Link from "next/link";
import { StoreIcon } from "lucide-react";

// Header, footer and the store widget for every demo-store page (PRD-05e §5e.1; EP-11).
export function DemoStoreShell({ name, city, widgetKey, product, children }: { name: string; city: string; widgetKey: string | null; product?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 sm:px-10">
          <Link href="/demo-store" className="flex items-center gap-2 text-title font-bold">
            <StoreIcon className="size-6 text-primary" aria-hidden />{name}
          </Link>
          <span className="text-caption text-muted-foreground">{city ? `فروشگاه لوازم خانگی · ${city}` : "فروشگاه لوازم خانگی"}</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8 sm:px-10">{children}</main>
      <footer className="border-t px-6 pb-28 pt-5 text-center sm:pb-5 text-caption text-muted-foreground">
        فروشگاه نمونه برای نمایش ویجت · <Link href="/" className="underline">بازگشت به دستیار</Link>
      </footer>
      {/* The store widget, embedded the way a real store would (EP-11). */}
      {widgetKey && <script src="/widget.js" data-key={widgetKey} data-teaser={product ? "product" : undefined} data-product={product} async />}
    </div>
  );
}
