import type { StockResult } from "@/contracts/enums";

export type ProductVersionValues = {
  version: number;
  name: string;
  attributes: Record<string, string[]>;
  price: number | null;
  discount: number | null;
  isActive: boolean;
  approvedAt: string | null;
  rowVersion: number;
};

export type ProductVariant = {
  id: string;
  color: string;
  size: string;
  isActive: boolean;
  stock: StockResult;
  hasInventory: boolean;
};

export type ProductDetailData = {
  id: string;
  code: string;
  approved: ProductVersionValues | null;
  draft: ProductVersionValues | null;
  variants: ProductVariant[];
  history: { version: number; at: string; by: string }[];
};

export type ProductAttribute = {
  id: string;
  name: string;
  values: string[];
  level: "product" | "variant";
  isActive: boolean;
};
