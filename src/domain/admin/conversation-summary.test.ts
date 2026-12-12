import { describe, expect, it } from "vitest";
import { assistantEventLabel, conversationTopic, suggestedReferralAction } from "./conversation-summary";

describe("conversation summaries", () => {
  it("maps stored intent codes and Persian knowledge topics into the PRD labels", () => {
    expect(conversationTopic("product_info")).toBe("product_details");
    expect(conversationTopic("ارسال")).toBe("shipping");
    expect(conversationTopic("مرجوعی")).toBe("return_exchange");
    expect(conversationTopic(null)).toBeUndefined();
  });

  it("summarizes stock evidence and chooses a suggestion from the fixed list", () => {
    expect(assistantEventLabel({ type: "EV-05", payload: { result: "unknown" } })).toBe("موجودی را بررسی کرد (نامشخص)");
    expect(suggestedReferralAction("stock", true)).toBe("پیشنهاد جایگزین");
    expect(suggestedReferralAction("shipping", false)).toBe("ارسال اطلاعات سیاست");
  });
});
