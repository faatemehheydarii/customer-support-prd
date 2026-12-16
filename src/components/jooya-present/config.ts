// Editable content for the Jooya presentation (Ava, Dec 16). Change titles and links here; nothing else needs code.

/** Scenarios in the showcase picker. `placeholder: true` marks ones still waiting for their final content. */
export const SCENARIOS: { id: string; title: string; src: string; placeholder?: boolean }[] = [
  { id: "landing", title: "لندینگ جویا", src: "/jooya/new" },
  { id: "app", title: "اپ جویا (حالت شروع)", src: "/jooya/stage/app" },
  { id: "s1", title: "سناریو ۱ — عنوان را وارد کنید", src: "/jooya/stage/app", placeholder: true },
  { id: "s2", title: "سناریو ۲ — عنوان را وارد کنید", src: "/jooya/stage/app", placeholder: true },
  { id: "s3", title: "سناریو ۳ — عنوان را وارد کنید", src: "/jooya/stage/app", placeholder: true },
];

/** Closing slide. Replace the placeholders with real names. */
export const CREDITS = {
  product: "جویا",
  team: ["نام عضو تیم", "نام عضو تیم", "نام عضو تیم"],
  bootcamp: "عنوان بوت‌کمپ",
  institute: "نام مؤسسه‌ی برگزارکننده",
  mentors: ["نام منتور", "نام منتور"],
};

/** Presentation length for the timer, in minutes. */
export const TALK_MINUTES = 10;
