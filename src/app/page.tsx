import Link from "next/link";
import { MessageCircleIcon, ShoppingBagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listProducts, productDetail } from "@/server/store/catalog";
import { faPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

// Demo storefront (ENV-04, DEC-158): approved, active products from the database; opens the chat.
export default async function DemoStorefront() {
  const list = await listProducts("active");
  const products = (await Promise.all(list.map((p) => productDetail(p.id)))).flatMap((d) =>
    d?.approved ? [{ code: d.code, name: d.approved.name, price: d.approved.price, material: d.approved.attributes["جنس"] ?? [] }] : [],
  );
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-2 text-title font-semibold">
            <ShoppingBagIcon className="size-6 text-primary" aria-hidden />
            فروشگاه نمایشی
          </div>
          <Button asChild variant="outline">
            <Link href="/chat" target="_blank" rel="noopener">
              <MessageCircleIcon />
              پشتیبانی آنلاین
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="mb-6 text-title-lg font-bold">محصولات</h1>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <li key={p.code}>
              <Card className="h-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element -- static sample illustration */}
                <img src={`/products/${p.code}.svg`} alt={p.name} className="aspect-[4/5] w-full bg-muted object-cover" />
                <CardContent className="flex flex-col gap-1 p-4">
                  <span className="text-label font-medium">{p.name}</span>
                  <span className="text-caption text-muted-foreground">{p.material.join("، ")}</span>
                  {p.price != null && <span className="text-body tabular-nums">{faPrice(p.price)}</span>}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </main>

      {/* Opens in a new tab: the chat page has no link to other pages (PRD-05a), so the store stays open. */}
      <Link
        href="/chat"
        target="_blank"
        rel="noopener"
        className="fixed bottom-6 start-6 flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-label font-medium text-primary-foreground shadow-lg hover:bg-primary-hover"
      >
        <MessageCircleIcon className="size-5" aria-hidden />
        سؤالی دارید؟ از دستیار بپرسید
      </Link>
    </div>
  );
}
