import { afterEach, expect, it } from "vitest";
import { DEMO_PATHS, demoOpen, demoToken } from "./demo-pass";

afterEach(() => { delete process.env.DEMO_PASS; });
it("locks present and jooya, not the landing demo", () => {
  for (const p of ["/present", "/jooya", "/jooya/app", "/api/jooya/live"]) expect(DEMO_PATHS.test(p)).toBe(true);
  for (const p of ["/", "/demo/khaneh-ara", "/demo-store", "/jooyaa"]) expect(DEMO_PATHS.test(p)).toBe(false);
});
it("open with no passcode; with one, only the right cookie opens", async () => {
  expect(await demoOpen(undefined)).toBe(true);
  process.env.DEMO_PASS = "test-only";
  expect(await demoOpen(undefined)).toBe(false);
  expect(await demoOpen("x".repeat(64))).toBe(false);
  expect(await demoOpen(await demoToken("test-only"))).toBe(true);
});
