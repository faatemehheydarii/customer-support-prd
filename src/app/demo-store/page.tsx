import { demoStore } from "@/server/shop/public";
import { faPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

// Temporary demo store (PRD-05e SCR-31) with the store widget, until Codex delivers the full page.
export default async function DemoStore() {
  const store = await demoStore();
  if (!store) return <main className="p-8">فروشگاه نمونه هنوز آماده نیست.</main>;
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-title-lg font-bold">{store.name}</h1>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {store.products.map((p) => (
          <li key={p.slug} className="flex flex-col gap-2 rounded-lg border bg-card p-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- sample illustration */}
            <img src={p.imageUrl ?? ""} alt="" className="aspect-square w-full rounded-md bg-muted object-contain" />
            <span className="text-label">{p.name}</span>
            <span className="text-caption text-muted-foreground">{p.price ? faPrice(p.price) : "—"}</span>
          </li>
        ))}
      </ul>
      {/* The store widget, embedded the way a real store would (EP-11). */}
      {store.widgetKey && <script src="/widget.js" data-key={store.widgetKey} async />}
    </main>
  );
}
