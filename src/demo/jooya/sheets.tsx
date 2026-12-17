"use client";
import { useState, type ReactNode } from "react";
import { XIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";
import type { Prefs } from "@/server/jooya/agent";
import { AREAS, type Sheet } from "./shell";
import { store, useJooya } from "./store";

// The account sheets (Ava, Dec 16). All of it lives on this device; preferences are sent with each question so the
// answers use them (sizes skip a question, priority orders the results).

function Frame({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal aria-label={title} onClick={(e) => e.stopPropagation()} className="demo-sheet max-h-[88dvh] w-full max-w-[440px] overflow-y-auto rounded-t-[28px] bg-[#fbf8f3] p-6 sm:rounded-[28px]">
        <div className="mb-1 flex items-start justify-between gap-3"><b className="text-[18px]">{title}</b><button type="button" onClick={onClose} aria-label="بستن" className="-m-1 flex size-9 items-center justify-center rounded-full hover:bg-[#1a1714]/5"><XIcon className="size-5" /></button></div>
        {sub && <p className="mb-4 text-[13px] leading-6 text-[#665c52]">{sub}</p>}
        {children}
      </div>
    </div>
  );
}

const Choice = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className={cn("rounded-full px-3.5 py-2 text-[13px]", on ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#1a1714]/[0.06] hover:bg-[#1a1714]/10")}>{children}</button>
);

export function Sheets({ sheet, onClose }: { sheet: Sheet | null; onClose: () => void }) {
  if (sheet === "login") return <Login onClose={onClose} />;
  if (sheet === "prefs") return <PrefsSheet onClose={onClose} />;
  if (sheet === "memory") return <Memory onClose={onClose} />;
  if (sheet === "settings") return <Settings onClose={onClose} />;
  return null;
}

function Login({ onClose }: { onClose: () => void }) {
  const [code, setCode] = useState(false);
  return (
    <Frame title="ورود به جویا" sub="ورود آزمایشی است: شماره‌ای گرفته یا فرستاده نمی‌شود. بعد از ورود، ترجیحات و تاریخچه‌تان را از منوی حساب می‌بینید." onClose={onClose}>
      <span dir="ltr" className="block rounded-2xl bg-[#f3ede3] px-4 py-3 text-right tracking-widest text-[#665c52]">0912 ••• ••••</span>
      {code && <span dir="ltr" className="demo-rise mt-2 block rounded-2xl bg-[#f3ede3] px-4 py-3 text-center tracking-[0.5em]">• • • •</span>}
      <button type="button" onClick={() => (code ? (store.signIn(), onClose()) : setCode(true))} className="mt-4 w-full rounded-full bg-[#1a1714] py-3 font-bold text-[#f7f2ea]">{code ? "ورود آزمایشی" : "دریافت کد"}</button>
    </Frame>
  );
}

function PrefsSheet({ onClose }: { onClose: () => void }) {
  const { me } = useJooya();
  const [p, setP] = useState<Prefs>(me.prefs);
  const size = (k: "shoeSize" | "clothSize", v: string) => { const n = Number(v.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))); setP((x) => ({ ...x, [k]: n || undefined })); };
  return (
    <Frame title="ترجیحات من" sub="جویا با هر سؤال این‌ها را در نظر می‌گیرد. هر وقت بخواهید عوضشان کنید." onClose={onClose}>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[14px] font-semibold">در نتیجه‌ها اول چه بیاید؟</legend>
        <span className="flex flex-wrap gap-2">
          <Choice on={!p.priority} onClick={() => setP((x) => ({ ...x, priority: undefined }))}>فرقی نمی‌کند</Choice>
          <Choice on={p.priority === "price"} onClick={() => setP((x) => ({ ...x, priority: "price" }))}>قیمت مناسب‌تر</Choice>
          <Choice on={p.priority === "quality"} onClick={() => setP((x) => ({ ...x, priority: "quality" }))}>امتیاز و کیفیت بالاتر</Choice>
        </span>
      </fieldset>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 text-[13px] font-semibold">سایز کفش
          <input inputMode="numeric" value={p.shoeSize ? p.shoeSize.toLocaleString("fa-IR") : ""} onChange={(e) => size("shoeSize", e.target.value)} placeholder="مثلاً ۳۸" className="rounded-xl bg-white px-3 py-2.5 text-[14px] font-normal outline-none ring-1 ring-[#1a1714]/15" />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] font-semibold">سایز لباس
          <input inputMode="numeric" value={p.clothSize ? p.clothSize.toLocaleString("fa-IR") : ""} onChange={(e) => size("clothSize", e.target.value)} placeholder="مثلاً ۴۰" className="rounded-xl bg-white px-3 py-2.5 text-[14px] font-normal outline-none ring-1 ring-[#1a1714]/15" />
        </label>
      </div>
      <p className="mt-2 text-[12px] leading-6 text-[#8a7d6d]">با سایز ذخیره‌شده، جویا برای کفش و لباس دوباره سایز نمی‌پرسد.</p>
      <button type="button" onClick={() => { store.setPrefs(p); onClose(); }} className="mt-5 w-full rounded-full bg-[#1a1714] py-3 font-bold text-[#f7f2ea]">ذخیره</button>
    </Frame>
  );
}

function Memory({ onClose }: { onClose: () => void }) {
  const { me, convos } = useJooya();
  const p = me.prefs;
  const lines = [
    p.priority ? `در نتیجه‌ها اول ${p.priority === "price" ? "قیمت مناسب‌تر" : "امتیاز و کیفیت بالاتر"}` : null,
    p.shoeSize ? `سایز کفش ${p.shoeSize.toLocaleString("fa-IR")}` : null,
    p.clothSize ? `سایز لباس ${p.clothSize.toLocaleString("fa-IR")}` : null,
    `محدوده‌ی جستجو: ${AREAS[me.areaIndex] ?? AREAS[0]}`,
  ].filter(Boolean) as string[];
  return (
    <Frame title="آنچه جویا از من می‌داند" sub="همه‌چیز همین است و فقط روی همین دستگاه نگه داشته می‌شود. پیام‌ها و عکس‌ها روی سرور جویا ذخیره نمی‌شوند." onClose={onClose}>
      <ul className="flex flex-col gap-2 text-[14px]">{lines.map((l) => <li key={l} className="rounded-2xl bg-[#f3ede3] px-4 py-2.5">{l}</li>)}</ul>
      <p className="mt-3 rounded-2xl bg-[#f3ede3] px-4 py-2.5 text-[14px]">{convos.length ? `${convos.length.toLocaleString("fa-IR")} گفتگو در تاریخچه` : "تاریخچه خالی است"}</p>
      <div className="mt-5 flex flex-col gap-2">
        <button type="button" onClick={onClose} className="rounded-full bg-[#1a1714] py-3 font-bold text-[#f7f2ea]">باشه</button>
        <button type="button" onClick={() => { store.clearHistory(); }} disabled={!convos.length} className="rounded-full bg-[#1a1714]/[0.06] py-3 text-[14px] disabled:opacity-40">پاک کردن تاریخچه</button>
        <button type="button" onClick={() => { store.forgetAll(); onClose(); }} className="rounded-full py-2 text-[13px] text-[#b42318] hover:bg-[#b42318]/5">فراموش کردن همه‌چیز و خروج</button>
      </div>
    </Frame>
  );
}

function Settings({ onClose }: { onClose: () => void }) {
  const { me } = useJooya();
  return (
    <Frame title="تنظیمات" onClose={onClose}>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[14px] font-semibold">محدوده‌ی پیش‌فرض</legend>
        <span className="flex flex-wrap gap-2">{AREAS.map((a, i) => <Choice key={a} on={me.areaIndex === i} onClick={() => store.setArea(i)}>{a.split(" · ")[1]}</Choice>)}</span>
      </fieldset>
      <p className="mt-4 text-[12px] leading-6 text-[#8a7d6d]">صدا با تشخیص گفتار خود مرورگر به متن تبدیل می‌شود و قبل از ارسال آن را می‌بینید و ویرایش می‌کنید.</p>
      <button type="button" onClick={onClose} className="mt-5 w-full rounded-full bg-[#1a1714] py-3 font-bold text-[#f7f2ea]">باشه</button>
    </Frame>
  );
}
