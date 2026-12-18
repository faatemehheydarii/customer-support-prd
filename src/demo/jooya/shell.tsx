"use client";
import { useEffect, useRef, useState } from "react";
import { JooyaLogo, JooyaSymbol } from "@/components/jooya/logo";
import { BrainIcon, CakeIcon, ChevronDownIcon, LogInIcon, LogOutIcon, MapPinIcon, MessageCircleIcon, MoreHorizontalIcon, PanelRightCloseIcon, PanelRightOpenIcon, PencilIcon, PinIcon, PlaneIcon, RecycleIcon, ScrollTextIcon, SettingsIcon, ShoppingBagIcon, SlidersHorizontalIcon, SquarePenIcon, Trash2Icon, UserRoundIcon, UtensilsIcon, XIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";
import { groups, isOpen, store, useJooya, type Cat, type Convo } from "./store";

// The app around the conversation (Ava, Dec 16): a ChatGPT-like side panel that folds to a rail, real history kept
// on this device (open, rename, pin, delete with undo, grouped by time), work still waiting on the person, and one
// account menu (sign-in, preferences, what Jooya knows, settings, sign-out).

export const AREAS = ["تهران · شهرک غرب", "تهران · ونک", "تهران · تجریش", "تهران · تهرانپارس"];
export const COORDS: Record<string, { lat: number; lng: number }> = { "تهران · شهرک غرب": { lat: 35.7576, lng: 51.37 }, "تهران · ونک": { lat: 35.7575, lng: 51.41 }, "تهران · تجریش": { lat: 35.8044, lng: 51.4339 }, "تهران · تهرانپارس": { lat: 35.7385, lng: 51.547 } };
const CAT_ICON: Record<Cat, typeof ShoppingBagIcon> = { shop: ShoppingBagIcon, sell: RecycleIcon, food: UtensilsIcon, place: MapPinIcon, travel: PlaneIcon, plan: CakeIcon, poem: ScrollTextIcon, chat: MessageCircleIcon };

export function Logo({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn("flex items-center", className)}><JooyaLogo height={40} tone={dark ? "dark" : "light"} /></span>
  );
}

export function Sidebar({ open, onClose, active, onNew, onOpen, onSheet }: { open: boolean; onClose: () => void; active: string | null; onNew: () => void; onOpen: (c: Convo) => void; onSheet: (s: Sheet) => void }) {
  const { convos } = useJooya();
  const [slim, setSlim] = useState(false);
  const [undo, setUndo] = useState<Convo | null>(null);
  useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 6000); return () => clearTimeout(t); }, [undo]);
  const waiting = convos.filter(isOpen).slice(0, 3);
  const rail = slim; // desktop only; on phones the panel is a drawer
  return (
    <>
      {open && <button type="button" aria-label="بستن منو" onClick={onClose} className="fixed inset-0 z-40 bg-black/30 lg:hidden" />}
      {/* on phones the menu slides in from the left, where its button is (Ava, Dec 17); on desktop it is the side column */}
      <aside className={cn("fixed inset-y-0 end-0 z-50 flex w-[280px] flex-col bg-[#1a1714] text-[#f1eadf] transition-[transform,width] duration-200 lg:static lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full lg:translate-x-0", rail && "lg:w-[68px]")}>
        <div className={cn("flex items-center justify-between p-3", rail && "lg:flex-col lg:gap-3")}>
          <span className={cn(rail && "lg:hidden")}><Logo dark /></span>
          <button type="button" onClick={() => setSlim((x) => !x)} aria-label={rail ? "باز کردن پنل" : "جمع کردن پنل"} title={rail ? "باز کردن پنل" : "جمع کردن پنل"} className="group hidden size-10 items-center justify-center rounded-xl text-[#b3a797] hover:bg-white/10 hover:text-[#f7f2ea] lg:flex">
            {/* collapsed: the J mark, turning into «open panel» on hover, as in ChatGPT (Ava, Dec 17) */}
            {rail ? <><JooyaSymbol size={30} tone="dark" className="group-hover:hidden group-focus-visible:hidden" /><PanelRightOpenIcon className="hidden size-5 group-hover:block group-focus-visible:block" /></> : <PanelRightCloseIcon className="size-5" />}
          </button>
          <button type="button" onClick={onClose} aria-label="بستن" className="flex size-10 items-center justify-center lg:hidden"><XIcon className="size-5" /></button>
        </div>
        <div className="px-3">
          <button type="button" onClick={onNew} title="گفتگوی تازه" className={cn("flex w-full items-center gap-2 rounded-2xl bg-lime px-3 py-2.5 text-[14px] font-bold text-[#1a1714] hover:brightness-95", rail && "lg:justify-center lg:px-0")}><SquarePenIcon className="size-[18px] shrink-0" /><span className={cn(rail && "lg:hidden")}>گفتگوی تازه</span></button>
        </div>
        <nav aria-label="تاریخچه" className={cn("mt-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-3 [scrollbar-width:thin]", rail && "lg:hidden")}>
          {waiting.length > 0 && (
            <div className="flex flex-col gap-0.5">
              <span className="px-2 pb-1 text-[12px] text-[#b3a797]">کارهای در جریان</span>
              {waiting.map((c) => <Row key={`w-${c.id}`} c={c} active={active === c.id} onOpen={() => onOpen(c)} onDelete={() => setUndo(store.remove(c.id) ?? null)} waiting />)}
            </div>
          )}
          {groups(convos.filter((c) => !waiting.includes(c))).map((g) => (
            <div key={g.title} className="flex flex-col gap-0.5">
              <span className="px-2 pb-1 text-[12px] text-[#b3a797]">{g.title}</span>
              {g.items.map((c) => <Row key={c.id} c={c} active={active === c.id} onOpen={() => onOpen(c)} onDelete={() => setUndo(store.remove(c.id) ?? null)} />)}
            </div>
          ))}
          {convos.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/15 p-4 text-[13px] leading-6 text-[#b3a797]">
              هنوز گفتگویی ندارید. هر چه از جویا بپرسید اینجا می‌ماند تا دوباره بازش کنید.
              <span className="mt-1 block text-[11px] text-[#8a7d6d]">فقط روی همین دستگاه نگه داشته می‌شود.</span>
            </div>
          )}
        </nav>
        {rail && <span className="hidden flex-1 lg:block" />}
        <Account rail={rail} onSheet={onSheet} />
        {undo && (
          <div role="status" className="demo-rise absolute inset-x-3 bottom-20 flex items-center gap-2 rounded-2xl bg-[#f7f2ea] px-3 py-2.5 text-[13px] text-[#1a1714] shadow-lg">
            <span className="flex-1 truncate">«{undo.title}» حذف شد</span>
            <button type="button" onClick={() => { store.restore(undo); setUndo(null); }} className="rounded-full bg-[#1a1714] px-3 py-1 font-bold text-[#f7f2ea]">برگردان</button>
          </div>
        )}
      </aside>
    </>
  );
}

function Row({ c, active, onOpen, onDelete, waiting }: { c: Convo; active: boolean; onOpen: () => void; onDelete: () => void; waiting?: boolean }) {
  const [menu, setMenu] = useState(false);
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(c.title);
  const I = CAT_ICON[c.cat];
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const off = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [menu]);
  if (edit) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); store.rename(c.id, name); setEdit(false); }} className="flex items-center gap-2 rounded-xl bg-white/10 px-2 py-1.5">
        <I className="size-4 shrink-0 text-[#b3a797]" />
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onBlur={() => { store.rename(c.id, name); setEdit(false); }} aria-label="نام گفتگو" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none" />
      </form>
    );
  }
  return (
    <div ref={ref} className={cn("group relative flex items-center rounded-xl", active ? "bg-white/[0.12]" : "hover:bg-white/[0.06]")}>
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2.5 px-2 py-2 text-start text-[13px]">
        <I className={cn("size-4 shrink-0", waiting ? "text-lime" : "text-[#b3a797]")} />
        <span className="truncate">{c.title}</span>
        {c.pinned && !waiting && <PinIcon className="size-3 shrink-0 text-[#8a7d6d]" />}
      </button>
      <button type="button" onClick={() => setMenu((x) => !x)} aria-label={`گزینه‌های ${c.title}`} aria-expanded={menu} className={cn("me-1 flex size-7 shrink-0 items-center justify-center rounded-lg text-[#b3a797] hover:bg-white/10", !menu && "opacity-0 focus:opacity-100 group-hover:opacity-100 max-lg:opacity-100")}><MoreHorizontalIcon className="size-4" /></button>
      {menu && (
        <span role="menu" className="demo-rise absolute end-1 top-full z-10 mt-1 flex w-40 flex-col rounded-2xl bg-[#2a2420] p-1.5 text-[13px] shadow-xl ring-1 ring-white/10">
          <MenuItem icon={PencilIcon} onClick={() => { setMenu(false); setName(c.title); setEdit(true); }}>تغییر نام</MenuItem>
          <MenuItem icon={PinIcon} onClick={() => { setMenu(false); store.pin(c.id); }}>{c.pinned ? "برداشتن سنجاق" : "سنجاق کردن"}</MenuItem>
          <MenuItem icon={Trash2Icon} danger onClick={() => { setMenu(false); onDelete(); }}>حذف</MenuItem>
        </span>
      )}
    </div>
  );
}

function MenuItem({ icon: I, children, onClick, danger }: { icon: typeof PinIcon; children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return <button type="button" role="menuitem" onClick={onClick} className={cn("flex items-center gap-2 rounded-xl px-2.5 py-2 text-start hover:bg-white/10", danger && "text-[#ff9b8f]")}><I className="size-4" />{children}</button>;
}

export type Sheet = "login" | "prefs" | "memory" | "settings";
function Account({ rail, onSheet }: { rail: boolean; onSheet: (s: Sheet) => void }) {
  const { me } = useJooya();
  const [menu, setMenu] = useState(false);
  if (!me.signedIn) {
    return (
      <div className="border-t border-white/10 p-3">
        <button type="button" onClick={() => onSheet("login")} title="ورود" className={cn("flex w-full items-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-[14px] hover:bg-white/[0.12]", rail && "lg:justify-center lg:px-0")}><LogInIcon className="size-[18px] shrink-0" /><span className={cn(rail && "lg:hidden")}>ورود</span></button>
      </div>
    );
  }
  return (
    <div className="relative border-t border-white/10 p-3">
      {menu && (
        <span role="menu" className="demo-rise absolute inset-x-3 bottom-full mb-1 flex flex-col rounded-2xl bg-[#2a2420] p-1.5 text-[13px] shadow-xl ring-1 ring-white/10 lg:min-w-[220px]">
          <MenuItem icon={SlidersHorizontalIcon} onClick={() => { setMenu(false); onSheet("prefs"); }}>ترجیحات من</MenuItem>
          <MenuItem icon={BrainIcon} onClick={() => { setMenu(false); onSheet("memory"); }}>آنچه جویا از من می‌داند</MenuItem>
          <MenuItem icon={SettingsIcon} onClick={() => { setMenu(false); onSheet("settings"); }}>تنظیمات</MenuItem>
          <span className="my-1 h-px bg-white/10" />
          <MenuItem icon={LogOutIcon} onClick={() => { setMenu(false); store.signOut(); }}>خروج</MenuItem>
        </span>
      )}
      <button type="button" onClick={() => setMenu((x) => !x)} aria-expanded={menu} className={cn("flex w-full items-center gap-2.5 rounded-2xl px-2 py-2 text-start hover:bg-white/[0.08]", rail && "lg:justify-center lg:px-0")}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-[#1a1714]"><UserRoundIcon className="size-[18px]" /></span>
        <span className={cn("flex min-w-0 flex-1 flex-col", rail && "lg:hidden")}><b className="text-[13px]">کاربر آزمایشی</b><span className="text-[11px] text-[#b3a797]">حساب آزمایشی روی همین دستگاه</span></span>
        <ChevronDownIcon className={cn("size-4 text-[#b3a797]", rail && "lg:hidden")} />
      </button>
    </div>
  );
}

/** The area the answer is for, as a chip inside the composer. */
export function AreaChip() {
  const { me } = useJooya();
  const [open, setOpen] = useState(false);
  const area = AREAS[me.areaIndex] ?? AREAS[0];
  return (
    <span className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} title="محدوده‌ی جستجو" className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] text-[#665c52] hover:bg-[#1a1714]/5"><MapPinIcon className="size-4" /><span className="whitespace-nowrap">{area.split(" · ")[1]}</span><ChevronDownIcon className="size-3.5" /></button>
      {open && (
        <span className="demo-rise absolute bottom-full start-0 z-30 mb-1 flex w-52 flex-col rounded-2xl bg-[#fbf8f3] p-1.5 shadow-lg ring-1 ring-[#1a1714]/10">
          <span className="px-3 py-1.5 text-[11px] text-[#8a7d6d]">جواب‌ها برای کدام محدوده؟</span>
          {AREAS.map((a, i) => <button key={a} type="button" onClick={() => { store.setArea(i); setOpen(false); }} className={cn("rounded-xl px-3 py-2 text-start text-[13px]", a === area ? "bg-lime" : "hover:bg-[#1a1714]/5")}>{a}</button>)}
        </span>
      )}
    </span>
  );
}
