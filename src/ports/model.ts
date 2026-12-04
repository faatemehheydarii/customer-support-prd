// Model port (docs/architecture.md §5.4). Adapters live in src/server/model.
import type { Understanding, Vocabulary } from "@/domain/assistant/types";

export type ModelResult<T> = { value: T; usage: unknown; cost: number | null; durationMs: number };
export type Tone = "formal" | "friendly";

export interface ModelPort {
  readonly name: string;
  understand(input: { text: string; history: string[]; vocabulary: Vocabulary; clarifyProduct?: string | null }, signal: AbortSignal): Promise<ModelResult<Understanding>>;
  compose(input: { facts: string; question: string; tone: Tone; toneNote?: string | null }, signal: AbortSignal): Promise<ModelResult<string>>;
  summarize(input: { transcript: string }, signal: AbortSignal): Promise<ModelResult<string>>;
}
