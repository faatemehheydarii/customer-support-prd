"use server";

import { createPartnerRequest } from "@/server/shop/public";

// L5 «درخواست همکاری» (PRD-05d; Q-56). Public, no sign-in; validation lives in createPartnerRequest.
export async function partnerRequestAction(input: unknown) {
  const v = (input ?? {}) as Record<string, unknown>;
  const s = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : "");
  return createPartnerRequest({ name: s("name"), storeName: s("storeName"), city: s("city"), contact: s("contact"), message: s("message") });
}
