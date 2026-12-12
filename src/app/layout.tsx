import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const vazirmatn = localFont({
  src: "../assets/fonts/Vazirmatn-Variable.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
  display: "swap",
});

const estedad = localFont({
  src: [
    { path: "../assets/fonts/Estedad-Arabic-Variable.woff2", weight: "100 900" },
    { path: "../assets/fonts/Estedad-Latin-Variable.woff2", weight: "100 900" },
  ],
  variable: "--font-estedad",
  display: "swap",
});

const lalezar = localFont({
  src: [
    { path: "../assets/fonts/Lalezar-Arabic.woff2", weight: "400" },
    { path: "../assets/fonts/Lalezar-Latin.woff2", weight: "400" },
  ],
  variable: "--font-lalezar",
  display: "swap",
});

export const metadata: Metadata = {
  title: "خانه‌آرا — دستیار خرید و پشتیبانی لوازم خانگی",
  description: "نیازتان را بگویید؛ خانه‌آرا از فروشگاه‌های همکار سه گزینه مناسب با قیمت به‌روز پیشنهاد می‌دهد.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${estedad.variable} ${lalezar.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster position="top-center" dir="rtl" />
      </body>
    </html>
  );
}
