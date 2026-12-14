import { ArrowLeftIcon, CreditCardIcon, MapPinIcon, ScaleIcon, SearchIcon } from "lucide-react";
import { KHANEH_SERVICES, SERVICE_GROUPS } from "@/demo/services";

// «به سرویس‌های ایرانی وصل است» (Ava, Dec 14): which Iranian services Khaneh-Ara reads through the open iran-mcp
// servers, and the honest status of each. Ordering and payment are shown as a demo until real gateways are wired.
const FLOW = [
  { icon: SearchIcon, t: "جستجو", d: "در دیجی‌کالا، ترب، تکنولایف و ایمالز" },
  { icon: ScaleIcon, t: "مقایسه", d: "قیمت هر فروشگاه با منبع و زمانش" },
  { icon: MapPinIcon, t: "آدرس", d: "روی نقشه یا با کد پستی" },
  { icon: CreditCardIcon, t: "پرداخت", d: "در نمونه، نمایشی است" },
];

export function McpSection() {
  const all = SERVICE_GROUPS.flatMap((g) => g.items);
  const items = KHANEH_SERVICES.map((n) => all.find((s) => s.name === n)!).filter(Boolean);
  return (
    <section id="services" className="scroll-mt-16 bg-foreground py-20 text-sidebar-foreground">
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
        <span className="mb-3 inline-flex rounded-full bg-lime px-3.5 py-1.5 text-label text-foreground">اتصال به سرویس‌های ایرانی</span>
        <h2 className="max-w-3xl font-display text-display md:text-[44px] md:leading-[1.3]">قیمت و موجودی، از خود فروشگاه‌های ایرانی</h2>
        <p className="mt-3 max-w-2xl text-body-lg text-sidebar-muted-foreground">خانه‌آرا از طریق سرورهای متن‌باز MCP به سرویس‌های ایرانی وصل می‌شود. همه فقط می‌خوانند؛ هیچ خرید یا آگهی‌ای بدون شما ثبت نمی‌شود.</p>

        <ol className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
          {FLOW.map((f, i) => (
            <li key={f.t} className="relative flex flex-col gap-2 rounded-[24px] bg-white/[0.06] p-4">
              <span className="flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-full bg-lime text-foreground"><f.icon className="size-4" aria-hidden /></span><b className="text-body-lg">{f.t}</b></span>
              <span className="text-caption text-sidebar-muted-foreground">{f.d}</span>
              {i < FLOW.length - 1 && <ArrowLeftIcon className="absolute -start-2.5 top-1/2 hidden size-4 -translate-y-1/2 text-lime md:block" aria-hidden />}
            </li>
          ))}
        </ol>

        <ul className="mt-8 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((s) => (
            <li key={s.name} className="flex items-start gap-3 rounded-2xl bg-white/[0.04] px-4 py-3">
              <span className={`mt-2 size-2 shrink-0 rounded-full ${s.status === "live" ? "bg-lime" : "bg-sidebar-muted-foreground"}`} aria-hidden />
              <span className="flex min-w-0 flex-col"><b className="text-body">{s.name} <span className="text-caption font-normal text-sidebar-muted-foreground">· {s.tools}</span></b><span className="text-caption text-sidebar-muted-foreground">{s.use}</span></span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex flex-wrap gap-4 text-caption text-sidebar-muted-foreground">
          <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-lime" />جستجوی زنده‌ی آزمایشی در جویا</span>
          <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-sidebar-muted-foreground" />آماده‌ی اتصال؛ در نمونه‌ها با داده‌ی نمونه</span>
        </p>
      </div>
    </section>
  );
}
