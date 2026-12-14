"use client";
import { useEffect, useState } from "react";
import { ArrowRightIcon, BadgeCheckIcon, RulerIcon, CheckIcon, ChevronLeftIcon, CreditCardIcon, HeadsetIcon, LockIcon, MapPinIcon, PackageIcon, ShoppingBagIcon, StoreIcon, TruckIcon, WrenchIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppDriver } from "../player";
import type { Scenario } from "../types";
import { Art } from "../ui/art";
import { fa, million, SourceChip, SourceScan, toman } from "../ui/bits";
import { BotBubble, Composer, Dots, FollowScroll, Tap, useAsk, UserBubble } from "../ui/chat";
import { PLACES, TehranMap } from "../ui/map";
import { best, BUNDLE, FRIDGES, KHANEH_SCENARIOS, NARROW } from "./data";

const ASK: Record<string, string> = {
  buy: "یه یخچال ساید بای ساید تا ۸۰ میلیون تومان می‌خوام که کم‌مصرف باشه و برای خانواده‌ی چهار نفره مناسب باشه.",
  price: "قیمت ساید بای ساید ال‌جی GC-B257 توی فروشگاه‌های مختلف چنده؟",
  bundle: "برای جهیزیه یخچال، لباسشویی، اجاق، تلویزیون و کتری می‌خوام؛ کلاً تا ۱۷۰ میلیون.",
  fit: "یه یخچال تا ۶۰ میلیون می‌خوام، جاش ۷۰ سانته.",
  support: "لباسشویی ال‌جی‌ام خطای OE می‌ده و آب رو تخلیه نمی‌کنه.",
  sell: "یخچال قبلیم رو می‌خوام بفروشم؛ ساید اسنوا، ۵ سالشه و سالمه. توی دیوار چند بذارم؟",
};

/** The Khaneh-Ara assistant prototype, driven by a scripted scenario (presenter) or playing on its own. */
export function KhanehDemo() {
  const d = useAppDriver(KHANEH_SCENARIOS);
  // On the landing page the phone plays a loop of scenarios with no controls: ?loop=buy,price&chrome=0
  const [opts, setOpts] = useState<{ loop: string[]; chrome: boolean }>({ loop: [], chrome: true });
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = setTimeout(() => setOpts({ loop: (q.get("loop") ?? "").split(",").filter(Boolean), chrome: q.get("chrome") !== "0" }), 0);
    return () => clearTimeout(t);
  }, []);
  const { local, embedded } = d;
  useEffect(() => {
    if (embedded || opts.loop.length === 0 || local.step < local.last) return;
    const i = opts.loop.indexOf(local.scenario.id);
    const t = setTimeout(() => local.select(opts.loop[(i + 1) % opts.loop.length]), 3500);
    return () => clearTimeout(t);
  }, [embedded, opts.loop, local]);
  if (!d.ready) return <div className="h-dvh bg-[#f3ede3]" />;
  return <KhanehScreen key={d.scenario.id} scenario={d.scenario} step={d.step} advance={d.advance} embedded={d.embedded || !opts.chrome} local={d.local} />;
}

function KhanehScreen({ scenario, step, advance, embedded, local }: { scenario: Scenario; step: number; advance: () => void; embedded: boolean; local: ReturnType<typeof useAppDriver>["local"] }) {
  const at = (id: string) => scenario.steps.findIndex((s) => s.id === id);
  const reached = (id: string) => { const i = at(id); return i >= 0 && step >= i; };
  const now = scenario.steps[step]?.id;
  const ask = useAsk(ASK[scenario.id], now === "ask", step > at("ask"));
  const checkout = scenario.id === "buy" && step >= at("address");

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#f3ede3] text-[#1a1714]">
      <header className="flex shrink-0 items-center gap-3 bg-[#1a1714] px-4 py-3 text-[#f7f2ea]">
        <span className="flex size-10 items-center justify-center rounded-full bg-lime text-[#1a1714]"><ShoppingBagIcon className="size-5" /></span>
        <span className="flex min-w-0 flex-col leading-tight">
          <b className="text-[16px]">خانه‌آرا</b>
          <span className="truncate text-[12px] text-[#b3a797]">دستیار خرید و پشتیبانی لوازم خانگی</span>
        </span>
        <span className="ms-auto flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px]"><HeadsetIcon className="size-4" />پشتیبان</span>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <div className="mx-auto flex min-h-0 w-full max-w-[860px] flex-1 flex-col">
          <FollowScroll dep={`${scenario.id}-${step}-${ask.sent}`} className="px-4 pb-4 pt-5 sm:px-8">
            <div className="flex flex-col gap-4">
              <BotBubble>سلام! بگید دنبال چه وسیله‌ای هستید، بودجه‌تون چقدره و جاش چقدر جا داره. از فروشگاه‌های مختلف می‌گردم و قیمت هر کدوم رو با منبعش نشون می‌دم.</BotBubble>
              {ask.sent && <UserBubble>{ASK[scenario.id]}</UserBubble>}
              {scenario.id === "buy" && <BuyChat reached={reached} now={now} advance={advance} />}
              {scenario.id === "price" && <PriceChat reached={reached} />}
              {scenario.id === "bundle" && <BundleChat reached={reached} now={now} advance={advance} />}
              {scenario.id === "fit" && <FitChat reached={reached} now={now} advance={advance} />}
              {scenario.id === "support" && <SupportChat reached={reached} now={now} advance={advance} />}
              {scenario.id === "sell" && <SellChat reached={reached} />}
            </div>
          </FollowScroll>
          <div className="shrink-0 px-3 pb-4 pt-1 sm:px-8">
            <Composer typing={ask.typing} text={ASK[scenario.id]} onTyped={ask.onTyped} placeholder="پیامتون رو بنویسید…" />
          </div>
        </div>
        {checkout && <Checkout step={step} at={at} advance={advance} />}
      </div>
      {!embedded && <MiniPlayer local={local} />}
    </div>
  );
}

/* ---------- scenario: buy (E2E) ---------- */
const NEEDS = ["ساید بای ساید", "تا ۸۰ میلیون", "کم‌مصرف (A+ و بهتر)", "۴ نفر ← حجم ۶۰۰ لیتر به بالا"];
const SCAN = [{ name: "دیجی‌کالا", what: "۴۲ مدل ساید" }, { name: "ترب", what: "قیمت ۱۸ فروشگاه" }, { name: "تکنولایف", what: "موجودی و ارسال" }, { name: "ایمالز", what: "مقایسه‌ی قیمت" }];

function Understand({ items, scan, done }: { items: string[]; scan: { name: string; what: string }[]; done: boolean }) {
  return (
    <BotBubble className="w-full max-w-[560px]">
      <span className="mb-2 flex items-center gap-2 text-[13px] text-[#665c52]">فهمیدم {!done && <Dots />}</span>
      <span className="mb-3 flex flex-wrap gap-1.5">{items.map((n, i) => <span key={n} className="demo-pop rounded-full bg-lime px-2.5 py-1 text-[13px] font-semibold" style={{ animationDelay: `${i * 120}ms` }}>{n}</span>)}</span>
      <SourceScan sources={scan} done={done} />
    </BotBubble>
  );
}

function BuyChat({ reached, now, advance }: { reached: (id: string) => boolean; now?: string; advance: () => void }) {
  return (
    <>
      {reached("scan") && <Understand items={NEEDS} scan={SCAN} done={reached("results")} />}
      {reached("results") && (
        <>
          <BotBubble>از ۴ فروشگاه، این سه تا با همه‌ی خواسته‌هاتون جورن:</BotBubble>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
            {FRIDGES.map((p, i) => (
              <article key={p.id} className={cn("demo-rise flex w-[230px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-[#fbf8f3] shadow-sm sm:w-auto", reached("offer") && p.id === "lg" && "ring-2 ring-[#1a1714]")} style={{ animationDelay: `${i * 140}ms` }}>
                <Art kind={p.art} className="h-28" tone={i === 0 ? "lime" : "sand"} />
                <div className="flex flex-1 flex-col gap-1.5 p-3.5">
                  {i === 0 && <span className="w-fit rounded-full bg-lime px-2 py-0.5 text-[11px] font-bold">بهترین تطابق</span>}
                  <b className="text-[14px] leading-6">{p.name}</b>
                  <span className="text-[12px] text-[#665c52]">{fa(p.volume)} لیتر · رده {p.energy} · عرض {fa(p.width)}</span>
                  <span className="mt-auto pt-1 text-[17px] font-black">{million(best(p).price)} <span className="text-[12px] font-normal text-[#665c52]">از {fa(p.offers.length)} فروشگاه</span></span>
                  <SourceChip name={best(p).source} when={best(p).when} className="w-fit" />
                </div>
              </article>
            ))}
          </div>
          {now === "results" && <Tap on onClick={advance} className="w-fit rounded-full bg-[#1a1714] px-4 py-2 text-[14px] text-[#f7f2ea]">مقایسه‌ی این سه</Tap>}
        </>
      )}
      {reached("compare") && <CompareTable />}
      {reached("compare") && (
        <BotBubble><b>ال‌جی GC-B257</b> با هر چهار خواسته‌ی شما جوره و مصرف برقش از بقیه کمتره. سامسونگ بی‌صداتره ولی ۱٫۶ میلیون گرون‌تره.</BotBubble>
      )}
      {reached("compare") && !reached("offer") && <Tap on={now === "compare"} onClick={advance} className="w-fit rounded-full bg-lime px-4 py-2 text-[14px] font-bold">انتخاب ال‌جی</Tap>}
      {reached("offer") && <OfferPick on={now === "offer"} advance={advance} />}
    </>
  );
}

function CompareTable() {
  const rows: { k: string; v: (p: (typeof FRIDGES)[number]) => string; good: (p: (typeof FRIDGES)[number]) => boolean }[] = [
    { k: "بهترین قیمت", v: (p) => million(best(p).price), good: (p) => best(p).price <= 80_000_000 },
    { k: "حجم (۴ نفر)", v: (p) => `${fa(p.volume)} لیتر`, good: (p) => p.volume >= 600 },
    { k: "مصرف برق", v: (p) => `رده ${p.energy}`, good: (p) => p.energy.startsWith("A+") },
    { k: "صدا", v: (p) => `${fa(p.noise)} دسی‌بل`, good: (p) => p.noise <= 40 },
    { k: "گارانتی", v: (p) => p.warranty, good: (p) => p.warranty.startsWith("۲۴") },
  ];
  return (
    <div className="demo-rise overflow-hidden rounded-3xl bg-[#1a1714] p-3 text-[#f7f2ea]">
      <div className="grid grid-cols-[88px_repeat(3,1fr)] gap-x-2 border-b border-white/10 pb-2 text-[12px]">
        <span />
        {FRIDGES.map((p) => <b key={p.id} className="truncate text-center">{p.brand}</b>)}
      </div>
      {rows.map((r, i) => (
        <div key={r.k} className="demo-rise grid grid-cols-[88px_repeat(3,1fr)] items-center gap-x-2 border-b border-white/5 py-2 text-[12px] last:border-0" style={{ animationDelay: `${i * 110}ms` }}>
          <span className="text-[#b3a797]">{r.k}</span>
          {FRIDGES.map((p) => (
            <span key={p.id} className="flex items-center justify-center gap-1 text-center">
              <span className={cn("size-1.5 shrink-0 rounded-full", r.good(p) ? "bg-lime" : "bg-[#e0a85a]")} aria-hidden />{r.v(p)}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function OfferPick({ on, advance }: { on: boolean; advance: () => void }) {
  const p = FRIDGES[0];
  const offers = [...p.offers].sort((a, b) => a.price - b.price);
  return (
    <BotBubble className="w-full max-w-[560px]">
      <b className="mb-2 block">قیمت ال‌جی GC-B257 در فروشگاه‌ها</b>
      <ul className="flex flex-col gap-2">
        {offers.map((o, i) => (
          <li key={o.store} className={cn("demo-rise flex items-center gap-3 rounded-2xl p-2.5", i === 0 ? "bg-lime/50 ring-1 ring-[#1a1714]/20" : "bg-[#1a1714]/[0.04]")} style={{ animationDelay: `${i * 120}ms` }}>
            <StoreIcon className="size-4 shrink-0" />
            <span className="flex min-w-0 flex-col"><b className="text-[14px]">{o.store}</b><span className="text-[12px] text-[#665c52]">{o.ship} · منبع: {o.source}، {o.when}</span></span>
            <b className="ms-auto whitespace-nowrap text-[15px]">{million(o.price)}</b>
          </li>
        ))}
      </ul>
      <Tap on={on} onClick={advance} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#1a1714] py-3 text-[15px] font-bold text-[#f7f2ea]">
        <ShoppingBagIcon className="size-4" />خرید از {offers[0].store} با خانه‌آرا
      </Tap>
    </BotBubble>
  );
}

/* ---------- checkout sheets: address → summary → pay → done ---------- */
function Checkout({ step, at, advance }: { step: number; at: (id: string) => number; advance: () => void }) {
  const s = step >= at("done") ? "done" : step >= at("pay") ? "pay" : step >= at("summary") ? "summary" : "address";
  const p = FRIDGES[0];
  const o = [...p.offers].sort((a, b) => a.price - b.price)[0];
  return (
    <div className="demo-sheet absolute inset-0 z-30 flex flex-col bg-[#f3ede3]">
      {s !== "pay" && (
        <div className="flex shrink-0 items-center gap-3 border-b border-[#1a1714]/10 bg-[#fbf8f3] px-4 py-3">
          <ArrowRightIcon className="size-5" />
          <b className="text-[16px]">{s === "address" ? "آدرس تحویل" : s === "summary" ? "خلاصه‌ی سفارش" : "سفارش ثبت شد"}</b>
          <Stepper i={s === "address" ? 0 : s === "summary" ? 1 : 3} />
        </div>
      )}
      <div className="mx-auto flex min-h-0 w-full max-w-[860px] flex-1 flex-col">
        {s === "address" && <AddressStep key="a" advance={advance} />}
        {s === "summary" && <SummaryStep key="s" price={o.price} store={o.store} advance={advance} />}
        {s === "pay" && <PayStep key="p" amount={o.price + 2_400_000} advance={advance} />}
        {s === "done" && <DoneStep key="d" />}
      </div>
    </div>
  );
}

function Stepper({ i }: { i: number }) {
  return (
    <span className="ms-auto flex items-center gap-1" aria-label={`مرحله‌ی ${fa(i + 1)} از ۴`}>
      {[0, 1, 2, 3].map((k) => <span key={k} className={cn("h-1.5 rounded-full transition-all", k <= i ? "w-5 bg-[#1a1714]" : "w-2.5 bg-[#1a1714]/15")} />)}
    </span>
  );
}

function AddressStep({ advance }: { advance: () => void }) {
  // The pin drops at «me», slides to the picked spot; the postal code then confirms the area.
  const [phase, setPhase] = useState(0);
  useEffect(() => { const t1 = setTimeout(() => setPhase(1), 1300), t2 = setTimeout(() => setPhase(2), 3200); return () => { clearTimeout(t1); clearTimeout(t2); }; }, []);
  const spot = phase === 0 ? { x: 110, y: 58 } : { x: 96, y: 66 };
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
      <TehranMap className="aspect-[4/3] w-full shrink-0 rounded-3xl" me={PLACES.saadat} pick={spot} focus={{ x: 105, y: 64, z: 2.4 }} />
      <p className="text-[13px] text-[#665c52]">نقشه را بکشید تا سنجاق روی خانه‌تان بنشیند، یا کد پستی را بزنید.</p>
      <label className="flex flex-col gap-1.5 text-[13px] font-semibold">کد پستی (اختیاری)
        <span dir="ltr" className="rounded-2xl bg-[#fbf8f3] px-4 py-3 text-right text-[17px] tracking-[0.2em] ring-1 ring-[#1a1714]/15">{phase >= 2 ? "۱۹۹۸۷-۷۳۱۵۴" : phase === 1 ? "۱۹۹۸۷" : ""}<span className="demo-caret" /></span>
      </label>
      {phase >= 2 && (
        <div className="demo-rise flex items-start gap-3 rounded-2xl bg-[#fbf8f3] p-3.5">
          <MapPinIcon className="mt-1 size-5 shrink-0" />
          <span className="flex flex-col"><b className="text-[15px]">سعادت‌آباد، بلوار پاکنژاد، کوچه‌ی ۱۲</b><span className="text-[12px] text-[#665c52]">موقعیت تقریبی از روی کد پستی · پلاک و واحد را در مرحله‌ی بعد بنویسید</span></span>
        </div>
      )}
      <Tap on={phase >= 2} onClick={advance} className="mt-auto w-full rounded-full bg-[#1a1714] py-3.5 text-[15px] font-bold text-[#f7f2ea]">تأیید آدرس</Tap>
    </div>
  );
}

function SummaryStep({ price, store, advance }: { price: number; store: string; advance: () => void }) {
  const ship = 1_200_000, install = 1_200_000;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
      <div className="demo-rise flex gap-3 rounded-3xl bg-[#fbf8f3] p-3">
        <Art kind="fridge-sbs" className="size-20 shrink-0 rounded-2xl" tone="lime" />
        <span className="flex flex-col justify-center gap-1"><b className="text-[14px]">{FRIDGES[0].name}</b><span className="text-[12px] text-[#665c52]">فروشنده: {store} · گارانتی {FRIDGES[0].warranty}</span></span>
      </div>
      <div className="demo-rise flex items-center gap-2 rounded-2xl bg-[#fbf8f3] p-3 text-[13px]"><TruckIcon className="size-4" />تحویل: پنجشنبه، ۱۶ تا ۲۰ · سعادت‌آباد</div>
      <dl className="demo-rise flex flex-col gap-2 rounded-3xl bg-[#fbf8f3] p-4 text-[14px]">
        {[["قیمت کالا", toman(price)], ["ارسال", toman(ship)], ["نصب در محل", toman(install)]].map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-[#665c52]">{k}</dt><dd>{v}</dd></div>)}
        <div className="mt-1 flex justify-between border-t border-[#1a1714]/10 pt-2 text-[16px] font-black"><dt>جمع</dt><dd>{toman(price + ship + install)}</dd></div>
      </dl>
      <Tap on onClick={advance} className="mt-auto flex w-full items-center justify-center gap-2 rounded-full bg-lime py-3.5 text-[15px] font-bold"><LockIcon className="size-4" />پرداخت {million(price + ship + install)}</Tap>
    </div>
  );
}

function PayStep({ amount, advance }: { amount: number; advance: () => void }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => { const t = [setTimeout(() => setPhase(1), 1400), setTimeout(() => setPhase(2), 3000), setTimeout(() => setPhase(3), 4300)]; return () => t.forEach(clearTimeout); }, []);
  // A generic payment-gateway look (no real gateway's name or logo), clearly marked as a demo; nothing is charged.
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#eef1f5] p-4 text-[#1f2937]">
      <div className="mx-auto flex w-full max-w-[440px] flex-col gap-3">
        <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 shadow-sm">
          <span className="flex items-center gap-2"><span className="flex size-9 items-center justify-center rounded-xl bg-[#f5c518]/90"><CreditCardIcon className="size-5 text-[#1f2937]" /></span><b className="text-[15px]">درگاه پرداخت</b></span>
          <span className="rounded-full bg-[#fde8e8] px-2.5 py-1 text-[11px] font-bold text-[#b42318]">نمایشی · بدون پرداخت واقعی</span>
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 text-[14px] shadow-sm"><span className="text-[#6b7280]">پذیرنده: خانه‌آرا</span><b className="text-[17px]">{toman(amount)}</b></div>
        <div className="flex flex-col gap-2.5 rounded-2xl bg-white p-4 text-[13px] shadow-sm">
          <span className="text-[#6b7280]">شماره کارت</span>
          <span dir="ltr" className="rounded-xl bg-[#f3f4f6] px-3 py-2.5 text-center text-[16px] tracking-[0.18em]">6037 •••• •••• 4410</span>
          <div className="grid grid-cols-2 gap-2">
            <span className="flex flex-col gap-1"><span className="text-[#6b7280]">CVV2</span><span className="rounded-xl bg-[#f3f4f6] px-3 py-2.5 text-center">•••</span></span>
            <span className="flex flex-col gap-1"><span className="text-[#6b7280]">انقضا</span><span dir="ltr" className="rounded-xl bg-[#f3f4f6] px-3 py-2.5 text-center">08 / 07</span></span>
          </div>
          <span className="text-[#6b7280]">رمز دوم پویا</span>
          <span className="flex gap-2">
            <span dir="ltr" className="flex-1 rounded-xl bg-[#f3f4f6] px-3 py-2.5 text-center tracking-[0.3em]">{phase >= 1 ? "••••••" : ""}</span>
            <span className="rounded-xl bg-[#e5e7eb] px-3 py-2.5 text-[12px]">{phase >= 1 ? "ارسال شد ✓" : "درخواست رمز"}</span>
          </span>
        </div>
        <Tap on={phase >= 2} onClick={advance} className={cn("w-full rounded-xl py-3.5 text-[15px] font-bold text-white", phase >= 3 ? "bg-[#16a34a]" : "bg-[#2563eb]")}>
          {phase >= 3 ? "پرداخت تأیید شد" : phase >= 2 ? "در حال پرداخت…" : "پرداخت"}
        </Tap>
        <span className="text-center text-[11px] text-[#6b7280]">این صفحه برای نمایش است. هیچ اطلاعات کارتی گرفته یا ذخیره نمی‌شود.</span>
      </div>
    </div>
  );
}

function DoneStep() {
  const steps = [["سفارش ثبت شد", "همین حالا", true], ["تأیید فروشنده", "تا ۱ ساعت", false], ["ارسال", "پنجشنبه", false], ["نصب در محل", "پنجشنبه", false]] as const;
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-4 overflow-y-auto p-6 text-center">
      <span className="demo-pop mt-4 flex size-20 items-center justify-center rounded-full bg-lime"><BadgeCheckIcon className="size-10" /></span>
      <b className="text-[22px]">سفارشتون ثبت شد</b>
      <span className="text-[14px] text-[#665c52]">کد پیگیری <b dir="ltr">KA-48213</b> · فروشنده: لوازم خانگی پارس</span>
      <ol className="mt-2 flex w-full max-w-[380px] flex-col gap-0 text-right">
        {steps.map(([t, w, done], i) => (
          <li key={t} className="demo-rise flex gap-3" style={{ animationDelay: `${300 + i * 160}ms` }}>
            <span className="flex flex-col items-center"><span className={cn("flex size-7 items-center justify-center rounded-full", done ? "bg-[#1a1714] text-lime" : "bg-[#1a1714]/10")}>{done ? <CheckIcon className="size-4" /> : <span className="size-2 rounded-full bg-[#1a1714]/30" />}</span>{i < 3 && <span className="h-7 w-px bg-[#1a1714]/15" />}</span>
            <span className="flex flex-col pb-3"><b className="text-[14px]">{t}</b><span className="text-[12px] text-[#665c52]">{w}</span></span>
          </li>
        ))}
      </ol>
      <span className="rounded-full bg-[#1a1714]/[0.06] px-3 py-1.5 text-[12px] text-[#665c52]">بعد از خرید هم برای راهنما و گارانتی همین‌جا هستیم</span>
    </div>
  );
}

/* ---------- scenario: price ---------- */
function PriceChat({ reached }: { reached: (id: string) => boolean }) {
  const p = FRIDGES[0];
  const all = [...p.offers, { store: "بانه کالا", source: "ترب", price: 81_200_000, when: "۱ ساعت پیش", ship: "" }, { store: "مسترکالا", source: "مسترکالا", price: 80_600_000, when: "۲۵ دقیقه پیش", ship: "" }].sort((a, b) => a.price - b.price);
  const hist = [84.1, 83.2, 83.9, 82.6, 81.4, 80.2, 79.6, 78.8, 79.1, 77.65];
  const max = Math.max(...hist), min = Math.min(...hist);
  return (
    <>
      {reached("scan") && <Understand items={["ال‌جی GC-B257", "همه‌ی فروشگاه‌ها"]} scan={[{ name: "ترب", what: "قیمت فروشگاه‌ها" }, { name: "دیجی‌کالا", what: "فروشنده‌ها" }, { name: "تکنولایف", what: "موجودی" }, { name: "مسترکالا", what: "قیمت و ارسال" }]} done={reached("table")} />}
      {reached("table") && (
        <BotBubble className="w-full max-w-[560px]">
          <b className="mb-1 block">قیمت در {fa(all.length)} فروشگاه</b>
          <span className="mb-2 block text-[12px] text-[#665c52]">اختلاف ارزان‌ترین و گران‌ترین: {million(all[all.length - 1].price - all[0].price)}</span>
          <ul className="flex flex-col">
            {all.map((o, i) => (
              <li key={o.store} className="demo-rise flex items-center gap-2 border-b border-[#1a1714]/[0.06] py-2 last:border-0" style={{ animationDelay: `${i * 100}ms` }}>
                <span className={cn("flex size-6 items-center justify-center rounded-full text-[11px] font-bold", i === 0 ? "bg-lime" : "bg-[#1a1714]/[0.06]")}>{fa(i + 1)}</span>
                <span className="flex min-w-0 flex-col"><b className="text-[14px]">{o.store}</b><SourceChip name={o.source} when={o.when} className="w-fit" /></span>
                <b className="ms-auto text-[15px]">{million(o.price)}</b>
              </li>
            ))}
          </ul>
        </BotBubble>
      )}
      {reached("trend") && (
        <BotBubble className="w-full max-w-[560px]">
          <b className="block">روند قیمت، ۹۰ روز اخیر</b>
          <svg viewBox="0 0 300 90" className="my-2 h-24 w-full" aria-label="نمودار روند قیمت">
            <polyline className="demo-draw" fill="none" stroke="#1a1714" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={hist.map((v, i) => `${10 + i * 31},${10 + ((max - v) / (max - min)) * 70}`).join(" ")} />
            <circle cx={10 + 9 * 31} cy={80} r="5" fill="#c8f560" stroke="#1a1714" strokeWidth="2" />
          </svg>
          <span className="text-[14px]">الان <b>۷٫۷٪ ارزان‌تر</b> از سه ماه پیشه و پایین‌ترین قیمتِ این مدت. اگه می‌خواید بخرید، زمان خوبیه.</span>
          <SourceChip name="ترب · تاریخچه‌ی قیمت" className="mt-2 w-fit" />
        </BotBubble>
      )}
    </>
  );
}

/* ---------- scenario: bundle ---------- */
function BundleChat({ reached, now, advance }: { reached: (id: string) => boolean; now?: string; advance: () => void }) {
  const swapped = reached("swap");
  const items = BUNDLE.map((b) => (swapped && b.alt ? { ...b, name: b.alt.name, price: b.alt.price, art: "fridge-sbs" as const } : b));
  const total = items.reduce((s, b) => s + b.price, 0), budget = 170_000_000;
  return (
    <>
      {reached("scan") && <Understand items={["۵ وسیله", "بودجه‌ی کل ۱۷۰ میلیون"]} scan={[{ name: "دیجی‌کالا", what: "یخچال و تلویزیون" }, { name: "تکنولایف", what: "لباسشویی" }, { name: "ترب", what: "اجاق گاز" }, { name: "باسلام", what: "کتری" }]} done={reached("plan")} />}
      {reached("plan") && (
        <div className="demo-rise flex flex-col gap-3 rounded-3xl bg-[#1a1714] p-4 text-[#f7f2ea]">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <span><span className="text-[12px] text-[#b3a797]">جمع پکیج</span><b className="block text-[24px] text-lime">{million(total)}</b></span>
            <span className="text-[13px] text-[#b3a797]">باقی‌مانده: {million(budget - total)}</span>
          </div>
          <span className="h-2 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-lime transition-all duration-700" style={{ width: `${(total / budget) * 100}%` }} /></span>
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-5">
            {items.map((b, i) => (
              <li key={b.cat} className={cn("demo-rise flex flex-col overflow-hidden rounded-2xl bg-[#fbf8f3] text-[#1a1714]", swapped && b.alt && "ring-2 ring-lime")} style={{ animationDelay: `${i * 110}ms` }}>
                <Art kind={b.art} className="h-20" tone={swapped && b.alt ? "lime" : "sand"} />
                <span className="flex flex-col gap-0.5 p-2.5"><span className="text-[11px] text-[#665c52]">{b.cat}</span><b className="text-[13px] leading-5">{b.name}</b><b className="text-[14px]">{million(b.price)}</b><SourceChip name={b.source} className="w-fit" /></span>
              </li>
            ))}
          </ul>
          {!swapped && <Tap on={now === "plan"} onClick={advance} className="w-fit rounded-full bg-lime px-4 py-2 text-[14px] font-bold text-[#1a1714]">یخچال رو ساید بای ساید کن</Tap>}
        </div>
      )}
      {swapped && <BotBubble>یخچال شد ساید بای ساید اسنوا (+{million(BUNDLE[0].alt!.price - BUNDLE[0].price)}). هنوز {million(budget - total)} زیر بودجه‌اید.</BotBubble>}
      {reached("list") && (
        <BotBubble className="w-full max-w-[560px]">
          <b className="mb-2 flex items-center gap-2"><PackageIcon className="size-4" />فهرست خرید آماده است</b>
          <ul className="flex flex-col gap-1.5 text-[14px]">{items.map((b) => <li key={b.cat} className="flex items-center gap-2"><span className="size-4 rounded border border-[#1a1714]/30" />{b.cat}: {b.name} <span className="ms-auto text-[#665c52]">{b.source}</span></li>)}</ul>
          <span className="mt-2 block text-[12px] text-[#665c52]">هر وسیله را از سایت همان فروشگاه می‌خرید؛ یا یکجا با خانه‌آرا.</span>
        </BotBubble>
      )}
    </>
  );
}

/* ---------- scenario: fit (width + budget) ---------- */
function FitChat({ reached, now, advance }: { reached: (id: string) => boolean; now?: string; advance: () => void }) {
  const space = 70, pick = NARROW[0];
  return (
    <>
      {reached("scan") && <Understand items={["یخچال فریزر", "تا ۶۰ میلیون", "عرض جا ۷۰ سانت"]} scan={[{ name: "دیجی‌کالا", what: "ابعاد و قیمت" }, { name: "تکنولایف", what: "موجودی" }, { name: "ترب", what: "قیمت فروشگاه‌ها" }]} done={reached("results")} />}
      {reached("results") && (
        <>
          <BotBubble>این سه تا هم توی بودجه‌اند، هم توی جای ۷۰ سانتی جا می‌شن:</BotBubble>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {NARROW.map((p, i) => (
              <article key={p.id} className={cn("demo-rise flex gap-3 rounded-3xl bg-[#fbf8f3] p-3 shadow-sm sm:flex-col", reached("fitcheck") && i === 0 && "ring-2 ring-[#1a1714]")} style={{ animationDelay: `${i * 130}ms` }}>
                <Art kind="fridge" className="size-24 shrink-0 rounded-2xl sm:h-28 sm:w-full" tone={i === 0 ? "lime" : "sand"} />
                <span className="flex flex-col gap-1"><b className="text-[14px] leading-6">{p.name}</b><span className="text-[12px] text-[#665c52]">عرض {fa(p.width)} سانت · رده {p.energy}</span><b className="text-[16px]">{million(p.price)}</b><SourceChip name={p.source} when={p.when} className="w-fit" /></span>
              </article>
            ))}
          </div>
          {now === "results" && <Tap on onClick={advance} className="w-fit rounded-full border border-[#1a1714]/20 bg-[#fbf8f3] px-4 py-2 text-[14px]"><RulerGlyph />جا می‌شه؟</Tap>}
        </>
      )}
      {reached("fitcheck") && (
        <BotBubble className="w-full max-w-[560px]">
          <b className="mb-3 block">اسنوا SN4-0270 توی جای شما</b>
          <div className="relative h-16 rounded-2xl bg-[#1a1714]/[0.05]">
            <span className="absolute inset-y-2 start-2 rounded-xl bg-lime transition-all duration-1000" style={{ width: `calc(${(pick.width / space) * 100}% - 8px)` }} />
            <span className="absolute inset-y-0 end-0 w-0.5 bg-[#1a1714]" />
            <span className="absolute -bottom-5 end-0 text-[11px] text-[#665c52]">۷۰ سانت</span>
          </div>
          <span className="mt-6 block text-[14px]">جا می‌شه؛ <b>۲ سانت</b> از عرض اضافه می‌مونه. برای تهویه پشتش چند سانت فاصله بذارید.</span>
        </BotBubble>
      )}
    </>
  );
}
function RulerGlyph() { return <RulerIcon className="me-1.5 inline size-4" aria-hidden />; }

/* ---------- scenario: support ---------- */
function SupportChat({ reached, now, advance }: { reached: (id: string) => boolean; now?: string; advance: () => void }) {
  return (
    <>
      {reached("guide") && (
        <BotBubble className="w-full max-w-[560px]">
          <span className="mb-1 flex items-center gap-2 text-[13px] text-[#665c52]"><WrenchIcon className="size-4" />از راهنمای لباسشویی ال‌جی (خطای OE = مشکل تخلیه)</span>
          <ol className="flex flex-col gap-2 text-[14px]">
            {["دستگاه را خاموش کنید و دوشاخه را بکشید.", "دریچه‌ی فیلتر پمپ (پایین، سمت راست) را باز کنید و آب را در ظرف تخلیه کنید.", "فیلتر را بچرخانید، بیرون بیاورید و پرز و سکه‌ها را بشویید.", "شلنگ تخلیه را نگاه کنید که خم یا بسته نباشد. بعد برنامه‌ی «تخلیه» را بزنید."].map((t, i) => (
              <li key={t} className="demo-rise flex gap-2" style={{ animationDelay: `${i * 160}ms` }}><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-lime text-[12px] font-bold">{fa(i + 1)}</span>{t}</li>
            ))}
          </ol>
          {!reached("fail") && <Tap on={now === "guide"} onClick={advance} className="mt-3 rounded-full border border-[#1a1714]/20 px-4 py-2 text-[13px]">انجام دادم، هنوز خطا می‌ده</Tap>}
        </BotBubble>
      )}
      {reached("fail") && <UserBubble>انجام دادم، هنوز خطا می‌ده.</UserBubble>}
      {reached("handoff") && (
        <BotBubble className="w-full max-w-[560px]">
          <span className="mb-2 flex items-center gap-2"><HeadsetIcon className="size-4" /><b>گفت‌وگو به کارشناس پشتیبانی فروشگاه رسید</b></span>
          <span className="block rounded-2xl bg-[#1a1714]/[0.05] p-3 text-[13px] leading-6">خلاصه برای کارشناس: لباسشویی ال‌جی ۹ کیلو، خطای OE. فیلتر پمپ و شلنگ بررسی شد؛ مشکل ماند. گارانتی: فعال تا ۱۴۰۶.</span>
          <span className="mt-2 block text-[13px] text-[#665c52]">لازم نیست از اول توضیح بدید. معمولاً کمتر از ۱۰ دقیقه جواب می‌دن.</span>
        </BotBubble>
      )}
    </>
  );
}

/* ---------- scenario: sell on Divar ---------- */
function SellChat({ reached }: { reached: (id: string) => boolean }) {
  const ads = [["ساید اسنوا ۲۸ فوت، تمیز", "۲۹ میلیون", "پونک"], ["ساید اسنوا ۵ سال کار", "۲۶٫۵ میلیون", "شهرک غرب"], ["یخچال ساید سالم کم‌کار", "۳۱ میلیون", "سعادت‌آباد"], ["ساید اسنوا نیاز به تعمیر جزئی", "۲۱ میلیون", "جنت‌آباد"]];
  return (
    <>
      {reached("scan") && <Understand items={["ساید اسنوا", "۵ ساله", "سالم"]} scan={[{ name: "دیوار", what: "آگهی‌های مشابه در تهران" }, { name: "دیوار", what: "قیمت‌گذاری پیشنهادی" }]} done={reached("range")} />}
      {reached("range") && (
        <BotBubble className="w-full max-w-[560px]">
          <b className="block">آگهی‌های مشابه (نمونه)</b>
          <ul className="my-2 flex flex-col gap-1.5 text-[13px]">{ads.map(([t, p, w], i) => <li key={t} className="demo-rise flex gap-2" style={{ animationDelay: `${i * 120}ms` }}><span className="truncate">{t}</span><span className="text-[#665c52]">{w}</span><b className="ms-auto whitespace-nowrap">{p}</b></li>)}</ul>
          <div className="mt-2 rounded-2xl bg-lime/60 p-3"><span className="text-[12px]">قیمت پیشنهادی</span><b className="block text-[20px]">۲۷ تا ۳۰ میلیون</b><span className="text-[12px]">برای فروش زودتر: ۲۷٫۵ میلیون</span></div>
          <SourceChip name="دیوار · ۲۳ آگهی مشابه" className="mt-2 w-fit" />
        </BotBubble>
      )}
      {reached("draft") && (
        <BotBubble className="w-full max-w-[560px]">
          <b className="mb-1 block">پیش‌نویس آگهی</b>
          <span className="block rounded-2xl bg-[#1a1714]/[0.05] p-3 text-[13px] leading-6">یخچال ساید بای ساید اسنوا، ۵ سال کار، کاملاً سالم و تمیز. بدون خط و ضربه. فقط به دلیل تعویض. قیمت: ۲۸٫۵ میلیون، قابل مذاکره.</span>
          <span className="mt-2 block text-[12px] text-[#665c52]">متن را کپی کنید و در دیوار آگهی بدهید. خانه‌آرا خودش آگهی ثبت نمی‌کند.</span>
        </BotBubble>
      )}
    </>
  );
}

/* ---------- standalone controls (not embedded) ---------- */
function MiniPlayer({ local }: { local: ReturnType<typeof useAppDriver>["local"] }) {
  return (
    <nav aria-label="نمونه‌ها" className="flex shrink-0 items-center gap-2 overflow-x-auto border-t border-[#1a1714]/10 bg-[#fbf8f3] px-3 py-2 text-[12px] [scrollbar-width:none]">
      {KHANEH_SCENARIOS.map((s) => (
        <button key={s.id} type="button" onClick={() => local.select(s.id)} className={cn("whitespace-nowrap rounded-full px-3 py-1.5", local.scenario.id === s.id ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#1a1714]/[0.06]")}>{s.title}</button>
      ))}
      <button type="button" onClick={local.restart} className="ms-auto flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 hover:bg-[#1a1714]/5"><ChevronLeftIcon className="size-3.5" />از اول</button>
    </nav>
  );
}
