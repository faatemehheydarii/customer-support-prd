// v3 shopping & support assistant shapes (PRD-04-EP08..EP11). Pure data; no framework imports.

export type Freshness = "fresh" | "stale" | "unknown"; // VL-32
export type Feedback = "cheaper" | "better" | "other_brand" | "other_design"; // VL-31

export type ShopOffer = {
  storeId: string;
  storeSlug: string;
  storeName: string;
  price: number | null;
  availability: "in_stock" | "out_of_stock" | "unknown";
  url: string;
  urlBroken: boolean;
  warranty: string | null;
  shipping: string | null;
  delivery: string | null;
  updatedAt: Date | null;
  thresholdMinutes: number;
  /** The store's last sync failed → its data counts as stale (US-09-02). */
  sourceFailed: boolean;
  conflicting: boolean;
};

export type ShopProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  model: string;
  category: string;
  specs: Record<string, string>;
  widthCm: number | null;
  depthCm: number | null;
  heightCm: number | null;
  style: string | null;
  colors: string[];
  qualityTier: number;
  imageUrl: string | null;
  guides: { title: string; body: string }[];
  warranty: string | null;
  offers: ShopOffer[];
};

export type CategoryInfo = { key: string; label: string; size: "large" | "small"; compare: string[] };

export type ShopStore = {
  id: string;
  slug: string;
  name: string;
  kind: "online" | "physical" | "both";
  city: string;
  supportHours: string;
  policies: Record<string, string>;
  branches: { name: string; city: string; address: string; hours: string; mapUrl: string }[];
};

/** A package: several categories, one total budget; picks are the customer's own swaps (category → product slug). */
export type Bundle = { cats: string[]; budget?: number; budgetSkipped?: boolean; picks?: Record<string, string> };

/** DS-24: only what the customer said or confirmed (DEC-323). */
export type Needs = {
  category?: string;
  budgetMax?: number;
  budgetMin?: number;
  brandIn?: string[];
  brandOut?: string[];
  maxWidth?: number;
  features?: string[];
  priority?: "price" | "quality" | "energy" | "quiet";
  style?: string;
  colors?: string[];
  excludeStyles?: string[];
  /** «کیفیت بالاتر» feedback: rank by quality tier first. */
  qualityFirst?: boolean;
  /** The customer said the budget does not matter (no second budget question). */
  budgetSkipped?: boolean;
  /** The customer said the width of the space does not matter. */
  widthSkipped?: boolean;
  /** An active package (several appliances, one budget). */
  bundle?: Bundle;
};

export type ShopIntent = "shop" | "more" | "feedback" | "compare" | "support" | "store_info" | "order" | "human" | "knowledge" | "bundle" | "unknown";

export type ShopUnderstanding = {
  intent: ShopIntent;
  needs: Needs;
  feedback?: Feedback;
  /** Products named in the message (slugs). */
  productRefs?: string[];
  /** Support / knowledge topic words. */
  topic?: string;
  /** Store named in the message (slug). */
  storeRef?: string;
  /** Asks for a physical branch / address. */
  branch?: boolean;
  /** Safety words (smell of burning, sparks, gas, leak). */
  safety?: boolean;
  /** Several appliances in one message, or a package word (جهیزیه، پکیج، تجهیز…). */
  bundle?: { cats: string[] };
  /** «کمکم کن انتخاب کنم»: start the choice from the beginning. */
  restart?: boolean;
};

export type ShopVocabulary = {
  categories: CategoryInfo[];
  brands: string[];
  styles: string[];
  colors: string[];
  products: { slug: string; name: string; brand: string; model: string }[];
  stores: { slug: string; name: string }[];
  topics: string[];
};
