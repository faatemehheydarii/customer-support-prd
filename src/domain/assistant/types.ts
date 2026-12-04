// Shapes shared by the assistant steps. Pure data; no framework imports.
export type Intent = "stock" | "product_info" | "recommend" | "rescue" | "order" | "knowledge" | "human" | "unknown";

export type Understanding = {
  intent: Intent;
  product?: string; // product name as in the catalog
  color?: string;
  size?: string;
  orderCode?: string;
  attributes?: Record<string, string[]>; // e.g. { فصل: ["تابستان"], دسته: ["مانتو"] }
  topic?: string; // knowledge topic keyword
  products?: string[]; // every product named in the message (comparison)
  obstacle?: "price" | "size" | "compare" | "doubt"; // VL-17 purchase obstacle (US-08-03)
};

export type CatalogVariant = { id: string; color: string; size: string; record: { availability: "in_stock" | "out_of_stock" | null; verifiedAt: Date | null } | null };
export type CatalogProduct = { id: string; code: string; name: string; image: string; price: number | null; attributes: Record<string, string[]>; variants: CatalogVariant[] };
export type KnowledgeItem = { id: string; versionNo: number; topic: string; body: string };
export type SampleOrderItem = { orderCode: string; statusText: string; trackingCode: string | null; deliveryDue: Date | null };

export type Vocabulary = { products: string[]; colors: string[]; sizes: string[]; attributes: Record<string, string[]>; topics: string[] };
