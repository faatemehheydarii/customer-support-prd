"use client";
import { useEffect, useState } from "react";
import { CoffeeIcon, CookingPotIcon, FanIcon, MicrowaveIcon, RefrigeratorIcon, WashingMachineIcon } from "lucide-react";

// Waiting state (Ava, Dec 14): our customers are not AI people and do not need to read what the assistant is doing.
// While they wait they see appliances gently taking turns on a shelf and a short, true tip about home appliances
// (taken from the product guides). No step-by-step machine talk.
const ICONS = [RefrigeratorIcon, WashingMachineIcon, MicrowaveIcon, CookingPotIcon, FanIcon, CoffeeIcon];
const TIPS = [
  "پشت یخچال دست‌کم ۵ سانت جا بذارید تا راحت نفس بکشه.",
  "دمای مناسب یخچال ۳ تا ۵ درجه است و فریزر منفی ۱۸.",
  "ماهی یک بار فیلتر پمپ لباسشویی رو تمیز کنید تا بو نگیره.",
  "لک روی ظرف‌ها معمولاً از کم بودن نمک یا براق‌کننده‌ی ظرفشوییه.",
  "سبد سرخ‌کن رو با اسفنج نرم بشویید، نه سیم ظرفشویی.",
  "اگه بوی گاز میاد، اول شیر گاز رو ببندید و پنجره‌ها رو باز کنید.",
];

export function Thinking() {
  const [tip] = useState(() => Math.floor(Math.random() * TIPS.length));
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((x) => x + 1), 3200);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex justify-end" role="status" aria-label="در حال آماده کردن جواب">
      <div className="flex max-w-[85%] flex-col gap-2.5 rounded-3xl rounded-ee-md bg-card px-5 py-3.5 shadow-sm">
        <span className="appliance-shelf flex items-end gap-3 text-foreground" aria-hidden>
          {ICONS.map((I, k) => <span key={k} className="appliance-hop" style={{ animationDelay: `${k * 180}ms` }}><I className="size-5" strokeWidth={1.5} /></span>)}
        </span>
        <span key={n} className="rise-in text-body text-muted-foreground">
          <b className="font-semibold text-foreground">یه نکته: </b>{TIPS[(tip + n) % TIPS.length]}
        </span>
      </div>
    </div>
  );
}
