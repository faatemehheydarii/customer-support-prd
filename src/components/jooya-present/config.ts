// Editable content for the Jooya presentation (Ava, Dec 17). Change titles and names here; nothing else needs code.
import { PLAYS } from "@/demo/jooya/demo-play";

/** Played scenarios in the showcase: the real app, moving on its own like a screen recording. */
export const SCENARIOS = Object.entries(PLAYS).map(([id, p]) => ({ id, title: p.title, src: `/jooya/new?in=stage&play=${id}` }));

/** Closing slide. */
export const CREDITS = {
  product: "جویا",
  tagline: "دستیار شخصی شما برای کارهای روزمره",
  team: ["فاطمه حیدری", "سعید مصفائی"],
  course: "AI PLAYERS & SOLUTION BUILDERS",
  organizer: "پرودمی",
  mentor: "عادل سربلوک‌زاده هرندی",
  when: "پاییز ۱۴۰۵",
};

/** Presentation length for the timer, in minutes. */
export const TALK_MINUTES = 10;
