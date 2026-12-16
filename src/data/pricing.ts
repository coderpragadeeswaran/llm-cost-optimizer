import type { ModelPrice } from "@/engine/types";

// Every number here comes from the provider's official pricing page on the
// date in checkedOn. PRICING_SOURCES.md lists the same numbers with links.
export const PRICES_CHECKED_ON = "2026-12-16";

const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://aistudio.google.com/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const TOGETHER = "https://docs.together.ai/docs/serverless/models";

const checkedOn = PRICES_CHECKED_ON;

export const MODELS: readonly ModelPrice[] = [
  // OpenAI: standard tier, prompts up to 272K tokens. Batch is 50% off.
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10, batchDiscount: 0.5, maxInputTokensAtThisPrice: 272_000, sourceUrl: OPENAI, checkedOn },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5, maxInputTokensAtThisPrice: 272_000, sourceUrl: OPENAI, checkedOn },
  { id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", inputPerM: 1, outputPerM: 5, cacheReadPerM: 0.05, cacheWritePerM: 1.25, batchDiscount: 0.5, maxInputTokensAtThisPrice: 272_000, sourceUrl: OPENAI, checkedOn },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5, maxInputTokensAtThisPrice: 272_000, sourceUrl: OPENAI, checkedOn },

  // Anthropic: cache write is the 5-minute price. Batch is 50% off.
  { id: "claude-fable-5.2", provider: "anthropic", name: "Claude Fable 5.2", inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, cacheWritePerM: 10, batchDiscount: 0.5, sourceUrl: ANTHROPIC, checkedOn },
  { id: "claude-opus-5.5", provider: "anthropic", name: "Claude Opus 5.5", inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 5, batchDiscount: 0.5, sourceUrl: ANTHROPIC, checkedOn },
  { id: "claude-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5, sourceUrl: ANTHROPIC, checkedOn },
  { id: "claude-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5", inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5, maxInputTokensAtThisPrice: 100_000, sourceUrl: ANTHROPIC, checkedOn },

  // Google Gemini: implicit caching, so writes cost normal input. Batch is 50% off.
  { id: "gemini-4-neon", provider: "google", name: "Gemini 4 Neon", inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.15, cacheWritePerM: null, batchDiscount: 0.5, sourceUrl: GOOGLE, checkedOn },
  { id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: null, batchDiscount: 0.5, sourceUrl: GOOGLE, checkedOn },
  { id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075, cacheWritePerM: null, batchDiscount: 0.5, sourceUrl: GOOGLE, checkedOn },
  { id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, cacheWritePerM: null, batchDiscount: 0.5, sourceUrl: GOOGLE, checkedOn },

  // Mistral: no cache price listed for Small 4 or Ministral. Batch is 50% off.
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, cacheWritePerM: null, batchDiscount: 0.5, sourceUrl: MISTRAL, checkedOn },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: null, cacheWritePerM: null, batchDiscount: 0.5, sourceUrl: MISTRAL, checkedOn },
  { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 (3B)", inputPerM: 0.1, outputPerM: 0.1, cacheReadPerM: null, cacheWritePerM: null, batchDiscount: 0.5, sourceUrl: MISTRAL, checkedOn },

  // DeepSeek: peak-hour prices (off-peak is half). Cache miss = input price. No batch API.
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: null, batchDiscount: null, sourceUrl: DEEPSEEK, checkedOn },
  { id: "deepseek-v4.1-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: null, batchDiscount: null, sourceUrl: DEEPSEEK, checkedOn },

  // Together AI (hosted open-weight). Batch discount only on some models, so not modelled.
  { id: "muse-spark-open", provider: "together", name: "Meta Muse Spark Open 816B", inputPerM: 1.25, outputPerM: 4.25, cacheReadPerM: 0.15, cacheWritePerM: null, batchDiscount: null, sourceUrl: TOGETHER, checkedOn },
  { id: "muse-glimmer-30b", provider: "together", name: "Meta Muse Glimmer 30B", inputPerM: 0.35, outputPerM: 1.5, cacheReadPerM: 0.04, cacheWritePerM: null, batchDiscount: null, sourceUrl: TOGETHER, checkedOn },
  { id: "qwen3.5-9b", provider: "together", name: "Qwen3.5 9B", inputPerM: 0.17, outputPerM: 0.25, cacheReadPerM: null, cacheWritePerM: null, batchDiscount: null, sourceUrl: TOGETHER, checkedOn },
];

export function getModel(id: string): ModelPrice {
  const model = MODELS.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}
