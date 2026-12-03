// Persian digits and Jalali dates for all product copy (DEC-69, DEC-120).
const STORE_TIME_ZONE = "Asia/Tehran";

export function faNumber(value: number): string {
  return value.toLocaleString("fa-IR");
}

export function faPrice(toman: number): string {
  return `${faNumber(toman)} تومان`;
}

export function faDate(date: Date | string, timeZone = STORE_TIME_ZONE): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
}

export function faTime(date: Date | string, timeZone = STORE_TIME_ZONE): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function faDateTime(date: Date | string, timeZone = STORE_TIME_ZONE): string {
  return `${faDate(date, timeZone)} · ${faTime(date, timeZone)}`;
}

/** «۱۲ دقیقه پیش» style relative time for queue wait times. */
export function faMinutesAgo(date: Date | string, now = new Date()): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(date).getTime()) / 60000));
  if (minutes < 1) return "همین حالا";
  if (minutes < 60) return `${faNumber(minutes)} دقیقه پیش`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${faNumber(hours)} ساعت پیش`;
  return faDate(date);
}

/** Normalizes Arabic/Persian letters, digits and spaces for search (DEC-100). */
export function normalizeFa(text: string): string {
  return text
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[‌‏]/g, " ")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}
