import type { Metadata } from "next";
import { LockIcon } from "lucide-react";

export const metadata: Metadata = { title: "ورود به نمونه‌ی نمایشی", robots: { index: false } };

export default async function Enter({ searchParams }: { searchParams: Promise<{ next?: string; wrong?: string }> }) {
  const { next = "/present", wrong } = await searchParams;
  return (
    <main dir="rtl" className="flex min-h-dvh items-center justify-center bg-[#f3ede3] p-6 text-[#1a1714]">
      <form method="post" action="/api/demo-pass" className="flex w-full max-w-[360px] flex-col gap-4 rounded-[28px] bg-[#fbf8f3] p-6 shadow-sm">
        <span className="flex size-12 items-center justify-center rounded-full bg-lime"><LockIcon className="size-5" /></span>
        <b className="text-[20px]">این صفحه نمایشی و خصوصی است</b>
        <p className="text-[14px] leading-7 text-[#665c52]">برای دیدن ارائه و جویا، رمزی را که به شما داده شده بزنید.</p>
        <input type="hidden" name="next" value={next} />
        <input name="pass" type="password" autoFocus required autoComplete="current-password" aria-label="رمز" placeholder="رمز" className="rounded-2xl bg-white px-4 py-3 text-[16px] outline-none ring-1 ring-[#1a1714]/20 focus:ring-2 focus:ring-[#1a1714]" />
        {wrong && <span className="text-[13px] text-[#b42318]">رمز درست نبود. دوباره امتحان کنید.</span>}
        <button type="submit" className="rounded-full bg-[#1a1714] py-3 text-[15px] font-bold text-[#f7f2ea]">ورود</button>
      </form>
    </main>
  );
}
