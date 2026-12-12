import Link from "next/link";
import { DemoStoreShell } from "@/components/demo-store/shell";
import { demoStore } from "@/server/shop/public";
import { faPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

// SCR-31 demo store home: only this store's products and prices (PRD-05e §5e.1; ND-44). No stock counts (DEC-80).
export default async function DemoStore() {
  const store = await demoStore();
  if (!store) return <main className="p-8 text-body">فروشگاه نمونه هنوز آماده نیست.</main>;
  const groups = new Map<string, typeof store.products>();
  for (const p of store.products) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
  return (
    <DemoStoreShell name={store.name} city={store.city} widgetKey={store.widgetKey}>
      <h1 className="mb-2 text-title-lg font-bold">محصولات {store.name}</h1>
      <p className="mb-8 text-body text-muted-foreground">برای انتخاب یا سؤال درباره محصولات، دکمه «سؤالی دارید؟» پایین صفحه را بزنید.</p>
      <div className="flex flex-col gap-10">
        {[...groups].map(([category, items]) => (
          <section key={category}>
            <h2 className="mb-4 text-title font-bold">{category}</h2>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {items.map((p) => (
                <li key={p.slug}>
                  <Link href={`/demo-store/${p.slug}`} className="flex h-full flex-col gap-2 rounded-3xl bg-card p-3 shadow-sm transition-transform hover:-translate-y-0.5">
                    {/* eslint-disable-next-line @next/next/no-img-element -- sample illustration */}
                    <img src={p.imageUrl ?? ""} alt="" className="aspect-square w-full rounded-2xl bg-white object-contain p-3 mix-blend-multiply" />
                    <span className="text-label">{p.name}</span>
                    <span className="text-caption text-muted-foreground">{p.brand}</span>
                    <span className="mt-auto text-label font-bold">{p.availability === "out_of_stock" ? "ناموجود" : p.price ? faPrice(p.price) : "تماس بگیرید"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </DemoStoreShell>
  );
}
