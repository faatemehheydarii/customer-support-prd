import { StoreIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// Partner stores under the hero, full width (Ava, Dec 14, after mori.ir's integrations band): rows of store cards that
// drift sideways. A store without its own logo gets a lettered mark. Motion stops on hover and for reduced motion.
type Store = { name: string; city: string | null; logoUrl: string | null };
const MARKS = ["bg-lime text-foreground", "bg-[#f4b183] text-foreground", "bg-[#9cc8f0] text-foreground", "bg-[#f2a7b6] text-foreground", "bg-background text-foreground"];

function Card({ s, i }: { s: Store; i: number }) {
  return (
    <li className="flex w-64 shrink-0 items-center gap-4 rounded-3xl border border-background/10 bg-background/[0.06] px-5 py-4">
      {s.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- store logo from the store's settings
        <img src={s.logoUrl} alt="" className="size-14 shrink-0 rounded-2xl bg-white object-contain p-1.5" />
      ) : (
        <span aria-hidden className={cn("flex size-14 shrink-0 items-center justify-center rounded-2xl font-display text-[26px]", MARKS[i % MARKS.length])}>{s.name.slice(0, 1)}</span>
      )}
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-body-lg font-bold">{s.name}</span>
        {s.city && <span className="text-caption text-background/60">{s.city}</span>}
      </span>
    </li>
  );
}

function Row({ stores, reverse }: { stores: Store[]; reverse?: boolean }) {
  // Repeat the list so one copy is wider than the screen, then render two copies for a seamless loop.
  const one = Array.from({ length: Math.max(2, Math.ceil(8 / stores.length)) }, () => stores).flat();
  return (
    <div className="marquee overflow-hidden">
      <ul className={cn("marquee-track flex w-max gap-4", reverse && "marquee-reverse")}>
        {[...one, ...one].map((s, i) => <Card key={i} s={s} i={stores.indexOf(s)} />)}
      </ul>
    </div>
  );
}

export function PartnerStrip({ stores }: { stores: Store[] }) {
  if (stores.length === 0) return null;
  const names = stores.map((s) => s.name).join("، ");
  return (
    <section aria-label="فروشگاه‌های همکار" className="overflow-hidden bg-foreground py-14 text-background">
      <div className="mx-auto mb-8 flex max-w-6xl flex-wrap items-end justify-between gap-3 px-6 sm:px-10">
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-label text-background/70"><StoreIcon className="size-4" aria-hidden />همکاران خانه‌آرا</span>
          <h2 className="font-display text-title-lg md:text-display">محصولات و قیمت‌ها از فروشگاه‌های همکار</h2>
        </div>
        <p className="text-body text-background/70">خرید را در سایت خود فروشگاه انجام می‌دهید.</p>
      </div>
      <p className="sr-only">فروشگاه‌های همکار: {names}</p>
      <div aria-hidden className="flex flex-col gap-4 [mask-image:linear-gradient(to_left,transparent,black_12%,black_88%,transparent)]">
        <Row stores={stores} />
        <Row stores={[...stores].reverse()} reverse />
      </div>
    </section>
  );
}
