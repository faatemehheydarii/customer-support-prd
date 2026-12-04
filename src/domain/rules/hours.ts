// Working hours (DEC-262). Keys are ISO weekdays 1=Mon … 7=Sun; value [open, close] or null.
export type WorkingHours = Record<string, [string, string] | null>;

export function isWorkingTime(hours: WorkingHours, now: Date, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const day = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[parts.weekday as string];
  const range = hours[String(day)];
  if (!range) return false;
  const hm = `${parts.hour}:${parts.minute}`;
  return hm >= range[0] && hm < range[1];
}
