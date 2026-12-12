import Link from "next/link";
import { Button } from "@/components/ui/button";

// Temporary landing (PRD-05d) until Codex delivers the full page — see docs/HANDOFF-SAEED-v3.md.
export default function Landing() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-display font-bold">دستیار خرید و پشتیبانی لوازم خانگی</h1>
      <p className="text-body-lg text-muted-foreground">نیازتان را بگویید؛ از میان فروشگاه‌های همکار سه گزینه مناسب با قیمت و دلیل پیشنهاد می‌دهیم، مقایسه می‌کنیم و در استفاده کنارتان هستیم.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild size="lg"><Link href="/app">شروع گفت‌وگو</Link></Button>
        <Button asChild size="lg" variant="outline"><Link href="/demo-store">دیدن ویجت روی یک فروشگاه نمونه</Link></Button>
      </div>
    </main>
  );
}
