export type ReportRangeKey = "today" | "7d" | "30d" | "custom";

type ValidRange = {
  ok: true;
  selection: ReportRangeKey;
  fromDay: string;
  toDay: string;
  from: Date;
  to: Date;
};

type InvalidRange = {
  ok: false;
  selection: ReportRangeKey;
  fromDay: string;
  toDay: string;
  error: string;
};

export type ReportRange = ValidRange | InvalidRange;

export function isDateOnly(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function addDays(day: string, count: number) {
  const [year, month, date] = day.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, date + count));
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(shifted.getUTCDate()).padStart(2, "0")}`;
}

function tehranToday(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function tehranStart(day: string) {
  return new Date(`${day}T00:00:00+03:30`);
}

export function resolveReportRange(
  selection: string | undefined,
  fromValue?: string,
  toValue?: string,
  now = new Date(),
): ReportRange {
  const key: ReportRangeKey = selection === "today" || selection === "30d" || selection === "custom" ? selection : "7d";
  const today = tehranToday(now);
  let fromDay: string;
  let toDay: string;

  if (key === "custom") {
    fromDay = fromValue ?? "";
    toDay = toValue ?? "";
    if (!isDateOnly(fromDay) || !isDateOnly(toDay)) {
      return { ok: false, selection: key, fromDay, toDay, error: "تاریخ شروع و پایان را درست وارد کنید." };
    }
    if (fromDay > toDay) {
      return { ok: false, selection: key, fromDay, toDay, error: "تاریخ شروع باید پیش از تاریخ پایان باشد." };
    }
  } else {
    toDay = today;
    const days = key === "today" ? 1 : key === "30d" ? 30 : 7;
    fromDay = addDays(today, 1 - days);
  }

  return {
    ok: true,
    selection: key,
    fromDay,
    toDay,
    from: tehranStart(fromDay),
    to: tehranStart(addDays(toDay, 1)),
  };
}
