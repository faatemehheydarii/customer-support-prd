// Model port (docs/architecture.md §5.4). Adapters live in src/server/model.
import type { ShopUnderstanding, ShopVocabulary } from "@/domain/shop/types";

/** EP-10: what the model read from a customer image (only values the catalog knows feed the search). */
export type ImageReading = { category?: string; style?: string; colors: string[]; material?: string; form?: string };

export type ModelResult<T> = { value: T; usage: unknown; cost: number | null; durationMs: number };
export type Tone = "formal" | "casual";

export interface ModelPort {
  readonly name: string;
  compose(input: { facts: string; question: string; tone: Tone; toneNote?: string | null }, signal: AbortSignal): Promise<ModelResult<string>>;
  summarize(input: { transcript: string }, signal: AbortSignal): Promise<ModelResult<string>>;
  understandShop(input: { text: string; vocabulary: ShopVocabulary; context?: string }, signal: AbortSignal): Promise<ModelResult<ShopUnderstanding>>;
  readImage(input: { image: Buffer; mime: string; vocabulary: ShopVocabulary }, signal: AbortSignal): Promise<ModelResult<ImageReading>>;
}
