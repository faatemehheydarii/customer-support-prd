import { describe, expect, it } from "vitest";
import { resolveReportRange } from "./date-range";

describe("resolveReportRange", () => {
  const now = new Date("2026-12-04T12:00:00Z");

  it("uses Tehran calendar days and an exclusive end for preset ranges", () => {
    const today = resolveReportRange("today", undefined, undefined, now);
    expect(today.ok).toBe(true);
    if (!today.ok) return;
    expect(today.fromDay).toBe("2026-12-04");
    expect(today.toDay).toBe("2026-12-04");
    expect(today.from.toISOString()).toBe("2026-12-03T20:30:00.000Z");
    expect(today.to.toISOString()).toBe("2026-12-04T20:30:00.000Z");

    const sevenDays = resolveReportRange("7d", undefined, undefined, now);
    expect(sevenDays.ok).toBe(true);
    if (sevenDays.ok) expect([sevenDays.fromDay, sevenDays.toDay]).toEqual(["2026-11-28", "2026-12-04"]);
  });

  it("rejects malformed, impossible and reversed custom ranges", () => {
    expect(resolveReportRange("custom", "2026-02-31", "2026-03-01").ok).toBe(false);
    expect(resolveReportRange("custom", "2026-12-05", "2026-12-04")).toMatchObject({
      ok: false,
      error: "تاریخ شروع باید پیش از تاریخ پایان باشد.",
    });
  });

  it("includes the selected end date in custom ranges", () => {
    const range = resolveReportRange("custom", "2026-12-01", "2026-12-04", now);
    expect(range.ok).toBe(true);
    if (range.ok) {
      expect(range.fromDay).toBe("2026-12-01");
      expect(range.toDay).toBe("2026-12-04");
      expect(range.to.toISOString()).toBe("2026-12-04T20:30:00.000Z");
    }
  });
});
