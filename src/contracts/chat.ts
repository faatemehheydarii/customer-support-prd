import { z } from "zod";

// Chat page view-model (PRD-05a). The page renders only from this; it never decides rules.
// Owner: Claude.

export const chatStates = ["loading", "load_error", "H1", "H2", "H3", "H4", "H5", "H6", "H7", "H8", "H9", "H10"] as const;
export type ChatStateKey = (typeof chatStates)[number];

export const productCardSchema = z.object({
  productId: z.string(),
  name: z.string(),
  variantLabel: z.string().optional(), // « · رنگ · سایز» for alternatives
  price: z.number().int().nonnegative().nullable(),
  imageUrl: z.string().nullable(),
  line: z.object({ kind: z.enum(["reason", "diff"]), text: z.string() }),
});
export type ProductCard = z.infer<typeof productCardSchema>;

// v3 (EP-08, EP-09): product cards with offers, comparison, image reading, store info.
export const shopOfferSchema = z.object({
  storeName: z.string(),
  storeSlug: z.string(),
  price: z.number().int().nullable(),
  availability: z.enum(["in_stock", "out_of_stock", "unknown"]),
  url: z.string(),
  warranty: z.string().nullable(),
  shipping: z.string().nullable(),
  delivery: z.string().nullable(),
  updatedAt: z.string().nullable(),
  thresholdMinutes: z.number().int(),
  sourceFailed: z.boolean(),
  conflicting: z.boolean(),
});
export type ShopOfferView = z.infer<typeof shopOfferSchema>;

export const shopCardSchema = z.object({
  productId: z.string(),
  slug: z.string(),
  name: z.string(),
  brand: z.string(),
  model: z.string(),
  imageUrl: z.string().nullable(),
  specs: z.array(z.tuple([z.string(), z.string()])),
  reason: z.string(),
  bestStore: z.string().nullable(),
  offers: z.array(shopOfferSchema),
  seenBefore: z.boolean().optional(),
  /** The customer's stated needs this product meets (all hard filters passed) — shown as check chips. */
  fits: z.array(z.string()).optional(),
  /** Outer size in cm for «جا می‌شود؟» (width, height, depth). */
  dims: z.object({ w: z.number().nullable(), h: z.number().nullable(), d: z.number().nullable() }).optional(),
});
export type ShopCard = z.infer<typeof shopCardSchema>;

export const shopBlockSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("products"), cards: z.array(shopCardSchema), more: z.boolean(), feedback: z.boolean() }),
  z.object({
    kind: z.literal("compare"),
    columns: z.array(z.object({ productId: z.string(), name: z.string(), imageUrl: z.string().nullable() })),
    rows: z.array(z.object({ label: z.string(), values: z.array(z.string()), differs: z.boolean() })),
    fits: z.array(z.string()),
  }),
  z.object({
    kind: z.literal("image"),
    imageId: z.string(),
    labels: z.array(z.object({ key: z.string(), label: z.string(), value: z.string() })),
    status: z.enum(["pending", "confirmed", "none"]),
  }),
  z.object({
    kind: z.literal("bundle"),
    budget: z.number().nullable(),
    total: z.number(),
    items: z.array(z.object({ category: z.string(), label: z.string(), canCheaper: z.boolean(), canBetter: z.boolean(), card: shopCardSchema })),
  }),
  // Selling one's own appliance: the Jooya answer (form, Divar market price, ready ad), drawn by its own components.
  z.object({ kind: z.literal("jooya"), answer: z.any() }),
  z.object({
    kind: z.literal("store"),
    slug: z.string(),
    name: z.string(),
    branches: z.array(z.object({ name: z.string(), city: z.string(), address: z.string(), hours: z.string(), mapUrl: z.string() })),
  }),
]);
export type ShopBlock = z.infer<typeof shopBlockSchema>;

export const messageActionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("confirm"), selected: z.enum(["yes", "no"]).nullable() }),
  z.object({
    kind: z.literal("clarify"),
    groups: z.array(z.object({ label: z.string(), options: z.array(z.string()) })),
    selected: z.array(z.string().nullable()).nullable(),
  }),
  z.object({ kind: z.literal("handoff"), label: z.enum(["گفت‌وگو با پشتیبان", "ثبت برای پشتیبانی"]) }),
  z.object({ kind: z.literal("retry_handoff") }),
  z.object({ kind: z.literal("starters"), options: z.array(z.string()) }),
]);
export type MessageAction = z.infer<typeof messageActionSchema>;

export const chatMessageSchema = z.object({
  id: z.string(),
  sender: z.enum(["customer", "assistant", "support", "system"]),
  body: z.string(),
  createdAt: z.string(),
  delivery: z.enum(["sending", "sent", "failed"]).default("sent"),
  supportName: z.string().optional(), // C3 label
  demo: z.boolean().optional(), // C9 «نمایشی» for sample orders
  cards: z.array(productCardSchema).optional(),
  shop: shopBlockSchema.optional(),
  /** Customer message carried an image (DS-26); served only to this browser while not deleted. */
  imageId: z.string().optional(),
  afterCards: z.string().optional(), // text after the cards
  action: messageActionSchema.optional(),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const chatViewSchema = z.object({
  state: z.enum(chatStates),
  storeName: z.string(),
  supportName: z.string().optional(), // H7 status bar
  messages: z.array(chatMessageSchema),
  typing: z.boolean(),
  /** v3: channel, host store (widget) and the editable needs summary (PRD-05a §5a.v3). */
  channel: z.enum(["app", "widget"]).default("app"),
  needs: z.array(z.object({ key: z.string(), label: z.string(), value: z.string() })).default([]),
});
export type ChatView = z.infer<typeof chatViewSchema>;

export const sendMessageSchema = z.object({
  id: z.uuid(),
  body: z.string().trim().min(1).max(1000),
  /** Widget public key; absent = the standalone app (EP-11). */
  widget: z.string().max(64).optional(),
});

/** Card buttons (US-08-03..05) and needs edits (US-08-01). */
export const shopActionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("more"), widget: z.string().max(64).optional() }),
  z.object({ kind: z.literal("feedback"), value: z.enum(["cheaper", "better", "other_brand", "other_design"]), widget: z.string().max(64).optional() }),
  z.object({ kind: z.literal("compare"), productIds: z.array(z.string().max(64)).min(2).max(3), widget: z.string().max(64).optional() }),
  z.object({ kind: z.literal("needs"), remove: z.string().max(32).optional(), budgetMax: z.number().int().positive().max(10_000_000_000).optional(), reset: z.boolean().optional(), widget: z.string().max(64).optional() }),
  z.object({ kind: z.literal("image_confirm"), imageId: z.string().max(64), keep: z.array(z.string().max(32)).max(10), widget: z.string().max(64).optional() }),
  z.object({ kind: z.literal("bundle"), op: z.enum(["cheaper", "better", "remove"]), category: z.string().max(32), widget: z.string().max(64).optional() }),
  z.object({ kind: z.literal("click"), productId: z.string().max(64), store: z.string().max(64), widget: z.string().max(64).optional() }),
]);
export type ShopAction = z.infer<typeof shopActionSchema>;
