import Link from "next/link";
import { notFound } from "next/navigation";
import { AskAboutProduct } from "@/components/demo-store/ask-button";
import { DemoStoreShell } from "@/components/demo-store/shell";
import { demoStoreProduct } from "@/server/shop/public";
import { faPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

// SCR-31 product page of the demo store (PRD-05e §5e.1). This store's price only (ND-44); no stock count (DEC-80).
export default async function DemoProduct({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = await demoStoreProduct(decodeURIComponent(slug));
  if (!found) notFound();
  const { store, product: p } = found;
  const specs = Object.entries(p.specs ?? {});
  return (
    <DemoStoreShell name={store.name} city={store.city} widgetKey={store.widgetKey} product={p.name}>
      <nav className="mb-6 text-caption text-muted-foreground">
        <Link href="/demo-store" className="hover:text-foreground">محصولات</Link> / {p.category}
      </nav>
      <div className="grid gap-8 md:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- sample illustration */}
        <img src={p.imageUrl ?? ""} alt={p.name} className="aspect-square w-full rounded-[28px] bg-white object-contain p-8" />
        <div className="flex flex-col gap-4">
          <h1 className="text-title-lg font-bold">{p.name}</h1>
          <p className="text-body text-muted-foreground">{p.brand} · <span dir="ltr">{p.model}</span></p>
          <p className="text-title font-bold">{p.availability === "out_of_stock" ? "ناموجود" : p.price ? faPrice(p.price) : "تماس بگیرید"}</p>
          {p.warranty && <p className="text-body">گارانتی: {p.warranty}</p>}
          <AskAboutProduct name={p.name} />
          {specs.length > 0 && (
            <table className="mt-2 w-full text-body">
              <caption className="mb-2 text-start text-title font-bold">مشخصات</caption>
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k} className="border-b last:border-0">
                    <th scope="row" className="py-2 pe-4 text-start font-normal text-muted-foreground">{k}</th>
                    <td className="py-2">{String(v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DemoStoreShell>
  );
}
