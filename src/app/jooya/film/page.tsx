import type { Metadata } from "next";
import { HeroFilm } from "@/components/jooya/hero-film";

// The hero film on its own (Ava, Dec 17): to review it before it goes into the landing, and to record it.
export const metadata: Metadata = { title: "جویا — فیلم هیرو", robots: { index: false } };

export default function FilmPreview() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f3ede3] p-6">
      <div className="w-full max-w-[560px]"><HeroFilm /></div>
    </div>
  );
}
