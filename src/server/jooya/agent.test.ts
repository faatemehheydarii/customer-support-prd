import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { rulePlan, type Msg } from "./agent";

// Ava's own test questions (Dec 14) and mixed follow-ups, read without the model.
const u = (text: string): Msg => ({ role: "user", text });
describe("jooya rule reading", () => {
  it("cinemas near me are places, not products", () => {
    const p = rulePlan([u("سینماهای نزدیک من کجان")]);
    expect(p.domain).toBe("place");
    expect(p.category).toBe("سینما");
  });
  it("a route with shoe shops on the way", () => {
    const p = rulePlan([u("می‌خوام از متروی آزادی برگردم خونمون شهرک غرب و تو این مسیر دنبال کفش فروشی می‌گردم")]);
    expect(p.domain).toBe("route");
    expect(p.category).toBe("کفش فروشی");
    expect(p.from).toContain("آزادی");
  });
  it("selling asks first, then reads the form answer in context", () => {
    expect(rulePlan([u("یخچالمو می‌خوام بفروشم")]).domain).toBe("sell");
    const p = rulePlan([u("یخچالمو می‌خوام بفروشم"), { role: "assistant", text: "[form:sell] برای قیمت‌گذاری یخچال" }, u("برند: ال‌جی · ۸ سال کار کرده · ۲۴ فوت")]);
    expect(p.domain).toBe("sell");
    expect(p.brand).toBe("ال‌جی");
    expect(p.ageYears).toBe(8);
    expect(p.category).toBe("یخچال");
  });
  it("food with a budget; a topic change mid-thread is read from the last turn", () => {
    const p = rulePlan([u("یخچال تا ۶۰ میلیون"), { role: "assistant", text: "[results] …" }, u("یه فست‌فود خوب نزدیک من تا ۵۰۰ هزار تومان")]);
    expect(p.domain).toBe("food");
    expect(p.budgetMax).toBe(500_000);
  });
  it("products, travel and Hafez", () => {
    expect(rulePlan([u("یه یخچال ساید بای ساید تا ۸۰ میلیون")]).domain).toBe("product");
    expect(rulePlan([u("آخر هفته دو شب با خانواده می‌خوام برم شمال")]).domain).toBe("travel");
    expect(rulePlan([u("یه فال حافظ بگیر")]).domain).toBe("poem");
    expect(rulePlan([u("داروخانه نزدیک ونک کجاست")]).near).toBe("ونک");
  });
});
