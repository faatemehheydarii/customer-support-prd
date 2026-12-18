"use client";
import { useState } from "react";
import { ArrowUpLeftIcon, BadgeCheckIcon, CheckIcon, CreditCardIcon, LockIcon, MapPinIcon, ScaleIcon, ShoppingCartIcon, StarIcon, TruckIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";
import type { Item } from "@/server/jooya/services";
import { fa } from "../ui/bits";
import { ActionCard } from "../ui/chat";
import { NeshanMap } from "../ui/neshan";
import type { AreaInfo } from "./live";

const toman = (n: number) => `${fa(n)} تومان`;
type Step = "offer" | "compare" | "cart" | "address" | "summary" | "pay" | "done";

/**
 * Buying inside the conversation (Ava, Dec 15): Jooya asks first, can compare with others at the same price, then
 * fills the cart, takes the address on the map, picks delivery and the gateway itself, and leaves only the final
 * payment to the person. Then it keeps the order and its tracking. Demo: no real cart, order or payment.
 */
/** What is in the basket, shown again before paying (Ava, Dec 17). The basket is Jooya's own demo basket: the
 * shop's real cart needs the person's shop account, so the shop page is one tap away instead. */
function Basket({ item, price, size, compact }: { item: Item; price: number; size?: string; compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-[12px] bg-white p-3 ring-1 ring-[#1a1714]/[0.06]", compact ? "mb-2" : "mt-3")}>
      {/* eslint-disable-next-line @next/next/no-img-element -- image from the shop */}
      {item.image ? <img src={item.image} alt="" className="size-14 shrink-0 rounded-[6px] object-contain" /> : <span className="flex size-14 shrink-0 items-center justify-center rounded-[6px] bg-[#f3ede3]"><ShoppingCartIcon className="size-5" /></span>}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-[13px]">
        <b className="line-clamp-2 leading-6">{item.title}</b>
        <span className="text-[#665c52]">{item.source}{size ? `، ${size}` : ""}، تعداد: ۱</span>
        <b>{toman(price)}</b>
      </span>
      {!compact && item.url && <a href={item.url} target="_blank" rel="noreferrer" className="flex shrink-0 items-center gap-1 self-end rounded-full px-2 py-1 text-[12px] text-[#665c52] underline-offset-4 hover:underline">صفحه‌ی کالا<ArrowUpLeftIcon className="size-3.5" /></a>}
    </div>
  );
}

export function BuyFlow({ first, pool, size, area }: { first: Item; pool: Item[]; size?: string; area: AreaInfo }) {
  const [item, setItem] = useState(first);
  const [step, setStep] = useState<Step>("offer");
  const [addr, setAddr] = useState(area.name);
  const [spot, setSpot] = useState<{ name: string; lat: number; lng: number } | null>(null);
  const [finding, setFinding] = useState(false);
  const [missed, setMissed] = useState(false);
  const [postal, setPostal] = useState("");
  const [paying, setPaying] = useState(false);
  const [track, setTrack] = useState(false);
  const order = useState(() => `JY-${Math.floor(10000 + Math.random() * 89999)}`)[0];
  const price = item.price ?? 0;
  const ship = price >= 1_000_000 ? 0 : 45_000;
  const reached = (s: Step) => ORDER.indexOf(step) >= ORDER.indexOf(s);
  const peers = pool.filter((x) => x !== first && x.price && price && Math.abs(x.price - price) <= price * 0.3).sort((a, b) => a.price! - b.price!).slice(0, 2);

  const find = async () => {
    setFinding(true); setMissed(false);
    const r = await fetch(`/api/jooya/geo?q=${encodeURIComponent(addr)}&lat=${area.lat}&lng=${area.lng}`).then((x) => x.json()).catch(() => null);
    setFinding(false);
    if (r?.lat) setSpot(r); else setMissed(true);
  };
  // Zarinpal sandbox when it is set up on the server (real gateway screens, no real money); otherwise the on-page demo.
  const pay = async () => {
    setPaying(true);
    const r = await fetch("/api/jooya/pay", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ amount: price + ship, title: item.title.slice(0, 100) }) }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    if (r?.url) { window.location.assign(r.url); return; }
    setTimeout(() => { setPaying(false); setStep("done"); }, 1800);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      {/* 1. ask first */}
      <ActionCard>
        <Mini item={item} />
        <p className="mt-3 text-[14px] leading-7">این را برایت بخرم؟ سبد، آدرس و ارسال را خودم جلو می‌برم و سفارش را تا رسیدن پیگیری می‌کنم. فقط پرداخت آخر با خودت است.</p>
        {step === "offer" && (
          <span className="mt-3 flex flex-wrap gap-2">
            <Btn dark onClick={() => setStep("cart")}><ShoppingCartIcon className="size-4" />بله، بخرش</Btn>
            {peers.length > 0 && <Btn onClick={() => setStep("compare")}><ScaleIcon className="size-4" />اول با هم‌قیمت‌ها مقایسه کن</Btn>}
            {item.url && <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-2 py-2 text-[13px] text-[#665c52] underline-offset-4 hover:underline">دیدن در {item.source}<ArrowUpLeftIcon className="size-4" /></a>}
          </span>
        )}
      </ActionCard>

      {/* 2. compare (optional) */}
      {step === "compare" && (
        <ActionCard>
          <b className="mb-2 block text-[14px]">در همین بازه‌ی قیمت:</b>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${peers.length + 1}, minmax(0, 1fr))` }}>
            {[first, ...peers].map((x, i) => (
              <div key={i} className={cn("flex flex-col gap-1.5 rounded-[8px] bg-white p-2.5 text-[12px]", i === 0 && "ring-2 ring-[#1a1714]")}>
                {/* eslint-disable-next-line @next/next/no-img-element -- image from the store */}
                {x.image ? <img src={x.image} alt="" className="aspect-square w-full rounded-[4px] object-contain" /> : null}
                <b className="line-clamp-3 text-[12px] leading-5">{x.title}</b>
                <b className="text-[14px]">{x.price ? toman(x.price) : "—"}</b>
                <span className="text-[#665c52]">{x.source}{x.rating ? <span className="ms-1 inline-flex items-center gap-0.5"><StarIcon className="size-3 fill-current" />{fa(x.rating)}</span> : null}</span>
                {i === 0 && <span className="text-[11px] font-bold">انتخاب شما</span>}
                {i > 0 && x.price! < price && <span className="text-[11px] font-bold text-[#2f6b1f]">{toman(price - x.price!)} ارزان‌تر</span>}
                <Btn dark={i === 0} small onClick={() => { setItem(x); setStep("cart"); }}>این را بخر</Btn>
              </div>
            ))}
          </div>
        </ActionCard>
      )}

      {/* 3. cart */}
      {reached("cart") && (
        <ActionCard>
          <span className="flex items-center gap-2 text-[14px]"><span className="flex size-7 items-center justify-center rounded-full bg-lime"><CheckIcon className="size-4" /></span>به سبد خرید اضافه شد</span>
          <Basket item={item} price={price} size={size} />
          <span className="mt-2 block text-[11px] leading-5 text-[#8a7d6d]">این سبد جویاست و برای نمایش است. افزودن مستقیم به سبد {item.source} وقتی ممکن می‌شود که فروشگاه با جویا همکاری کند.</span>
          {step === "cart" && <span className="mt-3 flex"><Btn dark onClick={() => setStep("address")}><MapPinIcon className="size-4" />آدرس تحویل</Btn></span>}
        </ActionCard>
      )}

      {/* 4. address on the map */}
      {reached("address") && (
        <ActionCard>
          <b className="mb-2 block text-[14px]">کجا بفرستم؟</b>
          <span className="flex gap-2">
            <input value={addr} onChange={(e) => setAddr(e.target.value)} disabled={step !== "address"} onKeyDown={(e) => { if (e.key === "Enter") find(); }} placeholder="محله، خیابان یا کوچه" className="min-w-0 flex-1 rounded-[10px] bg-white px-4 py-2.5 text-[14px] outline-none ring-1 ring-[#1a1714]/20" aria-label="آدرس" />
            {step === "address" && <Btn onClick={find}>{finding ? "دارم پیدا می‌کنم…" : "روی نقشه"}</Btn>}
          </span>
          {missed && <span className="mt-2 block text-[12px] text-[#9a3412]">این آدرس را روی نقشه پیدا نکردم. اسم محله یا خیابان اصلی را بنویسید.</span>}
          {spot && (
            <>
              {/* spaced from the address row; without map tiles, a plain address card instead of an empty sketch (Ava, Dec 17) */}
              <div className="mt-4">
                <NeshanMap className="h-[220px] w-full rounded-[12px]" pick center={{ lat: spot.lat, lng: spot.lng }} zoom={16} onCenter={step === "address" ? () => {} : undefined}
                  fallback={<div className="flex h-[120px] w-full items-center gap-3 rounded-[12px] bg-[#f3ede3] p-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#1a1714] text-lime"><MapPinIcon className="size-5" /></span><span className="flex flex-col gap-1 text-[13px] leading-6"><b>{spot.name}</b><span className="text-[#665c52]">نقشه الان بارگذاری نشد؛ آدرس از نشان پیدا شده و همین برای ارسال کافی است.</span></span></div>} />
              </div>
              <span className="mt-2 block text-[11px] text-[#8a7d6d]">اگر نقشه دیده می‌شود، آن را بکشید تا سوزن روی در خانه بنشیند.</span>
              <span className="mt-2 flex items-start gap-2 text-[13px]"><MapPinIcon className="mt-0.5 size-4 shrink-0" />{spot.name}</span>
              <label className="mt-2 flex items-center gap-2 text-[13px]">کد پستی (اختیاری)
                <input dir="ltr" inputMode="numeric" value={postal} disabled={step !== "address"} onChange={(e) => setPostal(e.target.value.replace(/[^\d۰-۹-]/g, "").slice(0, 11))} className="w-36 rounded-full bg-white px-3 py-1.5 text-center tracking-widest outline-none ring-1 ring-[#1a1714]/20" />
              </label>
              {step === "address" && <span className="mt-3 flex"><Btn dark onClick={() => setStep("summary")}>تأیید آدرس</Btn></span>}
            </>
          )}
        </ActionCard>
      )}

      {/* 5. summary: delivery and gateway picked by Jooya, only the payment left */}
      {reached("summary") && (
        <ActionCard>
          <b className="mb-2 block text-[14px]">همه‌چیز آماده است. فقط پرداخت مانده:</b>
          <Basket item={item} price={price} size={size} compact />
          <dl className="flex flex-col gap-1.5 rounded-[8px] bg-white p-3.5 text-[13px]">
            <Row k="قیمت کالا" v={toman(price)} />
            <Row k="ارسال" v={ship ? toman(ship) : "رایگان"} />
            <Row k="تحویل" v={`۲ تا ۳ روز کاری · ${spot?.name.split("،")[0] ?? area.name}`} />
            <Row k="درگاه" v="زرین‌پال، آزمایشی (بدون پرداخت واقعی)" />
            <div className="mt-1 flex justify-between border-t border-[#1a1714]/10 pt-2 text-[15px] font-black"><dt>جمع</dt><dd>{toman(price + ship)}</dd></div>
          </dl>
          {step === "summary" && <span className="mt-3 flex"><Btn lime onClick={() => setStep("pay")}><LockIcon className="size-4" />رفتن به پرداخت</Btn></span>}
        </ActionCard>
      )}

      {/* 6. the one thing left to the person */}
      {step === "pay" && (
        <div className="demo-rise mx-auto flex w-full max-w-[420px] flex-col gap-2.5 rounded-[24px] bg-[#eef1f5] p-4 text-[#1f2937]">
          <div className="flex items-center justify-between rounded-[8px] bg-white p-3 shadow-sm">
            <span className="flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-[6px] bg-[#f5c518]/90"><CreditCardIcon className="size-4" /></span><b className="text-[14px]">درگاه پرداخت</b></span>
            <span className="rounded-full bg-[#fde8e8] px-2.5 py-1 text-[11px] font-bold text-[#b42318]">آزمایشی · بدون پرداخت واقعی</span>
          </div>
          <div className="flex flex-col gap-1 rounded-[8px] bg-white p-3 text-[13px] shadow-sm">
            <span className="flex justify-between gap-3"><span className="line-clamp-1 text-[#374151]">{item.title}</span><span className="shrink-0">تعداد: ۱</span></span>
            {ship > 0 && <span className="flex justify-between text-[#6b7280]"><span>ارسال</span><span>{toman(ship)}</span></span>}
            <span className="flex justify-between border-t border-[#e5e7eb] pt-1.5"><span className="text-[#6b7280]">پذیرنده: جویا</span><b className="text-[16px]">{toman(price + ship)}</b></span>
          </div>
          <button type="button" onClick={pay} disabled={paying} className={cn("w-full rounded-[8px] py-3 text-[15px] font-bold text-white", paying ? "bg-[#16a34a]" : "bg-[#2563eb]")}>{paying ? "در حال پرداخت…" : "پرداخت"}</button>
          <span className="text-center text-[11px] text-[#6b7280]">به درگاه آزمایشی زرین‌پال می‌روید؛ هیچ پولی جابه‌جا نمی‌شود و جویا اطلاعات کارت نمی‌بیند.</span>
        </div>
      )}

      {/* 7. ordered, and Jooya keeps tracking it */}
      {step === "done" && (
        <ActionCard>
          <span className="flex items-center gap-3"><span className="demo-pop flex size-11 items-center justify-center rounded-full bg-lime"><BadgeCheckIcon className="size-6" /></span><span className="flex flex-col"><b className="text-[16px]">سفارشت ثبت شد</b><span className="text-[12px] text-[#665c52]">کد پیگیری <b dir="ltr">{order}</b> · {item.source} (نمایشی)</span></span></span>
          <ol className="mt-3 flex flex-col">
            {[["سفارش ثبت شد", "همین حالا", true], ["آماده‌سازی در انبار", track ? "در جریان" : "امروز", track], ["ارسال", "فردا", false], ["تحویل", "۲ تا ۳ روز کاری", false]].map(([t, w, d], i) => (
              <li key={String(t)} className="flex gap-3">
                <span className="flex flex-col items-center"><span className={cn("flex size-6 items-center justify-center rounded-full", d ? "bg-[#1a1714] text-lime" : "bg-[#1a1714]/10")}>{d ? <CheckIcon className="size-3.5" /> : <span className="size-1.5 rounded-full bg-[#1a1714]/30" />}</span>{i < 3 && <span className="h-5 w-px bg-[#1a1714]/15" />}</span>
                <span className="flex gap-2 pb-2 text-[13px]"><b>{String(t)}</b><span className="text-[#665c52]">{String(w)}</span></span>
              </li>
            ))}
          </ol>
          {!track ? <span className="mt-1 flex"><Btn onClick={() => setTrack(true)}><TruckIcon className="size-4" />سفارشم کجاست؟</Btn></span>
            : <p className="demo-rise mt-1 text-[13px] leading-7">فروشنده سفارش را تأیید کرده و در حال بسته‌بندی است. وقتی تحویل پست شد کد رهگیری را همین‌جا می‌گذارم و اگر دیر شد خودم پیگیری می‌کنم.</p>}
        </ActionCard>
      )}
    </div>
  );
}

const ORDER: Step[] = ["offer", "compare", "cart", "address", "summary", "pay", "done"];
function Row({ k, v }: { k: string; v: string }) { return <div className="flex justify-between gap-3"><dt className="shrink-0 text-[#665c52]">{k}</dt><dd className="text-end">{v}</dd></div>; }
function Btn({ children, onClick, dark, lime, small }: { children: React.ReactNode; onClick: () => void; dark?: boolean; lime?: boolean; small?: boolean }) {
  return <button type="button" onClick={onClick} className={cn("inline-flex items-center justify-center gap-1.5 rounded-full font-bold", small ? "px-3 py-1.5 text-[12px]" : "px-4 py-2.5 text-[14px]", lime ? "bg-lime text-[#1a1714]" : dark ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#1a1714]/[0.07] hover:bg-[#1a1714]/10")}>{children}</button>;
}
function Mini({ item }: { item: Item }) {
  return (
    <span className="flex gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- image from the store */}
      {item.image ? <img src={item.image} alt="" className="size-16 shrink-0 rounded-[8px] bg-white object-contain" /> : null}
      <span className="flex min-w-0 flex-col gap-0.5"><b className="line-clamp-2 text-[14px] leading-6">{item.title}</b><span className="text-[13px]">{item.price ? toman(item.price) : ""} <span className="text-[12px] text-[#665c52]">· {item.source}</span></span></span>
    </span>
  );
}
