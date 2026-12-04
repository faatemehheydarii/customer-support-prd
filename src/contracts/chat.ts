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
});
export type ChatView = z.infer<typeof chatViewSchema>;

export const sendMessageSchema = z.object({
  id: z.uuid(),
  body: z.string().trim().min(1).max(1000),
});
