import type { QualityNeed, QualityTier, TaskType } from "@/engine/types";

// Tiers come from the Artificial Analysis Intelligence Index, read 2026-12-16
// (https://artificialanalysis.ai/leaderboards/models). Cut-offs: frontier >= 59,
// strong 45-58, basic below 45 or unscored. MODEL_TIERS.md explains each call.
/** The benchmark every tier comes from; the confidence chips link here. */
export const TIER_SOURCE_URL = "https://artificialanalysis.ai/leaderboards/models";

export const MODEL_TIERS: Readonly<Record<string, QualityTier>> = {
  "claude-fable-5.2": "frontier", // 65
  "gpt-6.3-astra": "frontier", // 64
  "gemini-4-neon": "frontier", // 62
  "gemini-4-carbon": "frontier", // 60
  "claude-opus-5.5": "frontier", // 59
  "gpt-6.2-sol": "strong", // 57
  "claude-sonnet-5.5": "strong", // 55
  "gemini-4-hydrogen": "strong", // 54
  "gpt-6.1-terra": "strong", // 51
  "deepseek-v4.1-flash": "basic", // 41
  "claude-haiku-5.5": "basic", // 37
  "gpt-6-luna": "basic", // 28
  "mistral-large-4": "basic", // 26
  "muse-spark-open": "basic", // 25
  "deepseek-v4-pro": "basic", // 23
  "gemini-3.5-flash-lite": "basic", // 12
  "muse-glimmer-30b": "basic", // 6
  "mistral-small-4": "basic", // 4
  "ministral-3-3b": "basic", // unscored
  "qwen3.5-9b": "basic", // unscored
};

const TIER_RANK: Record<QualityTier, number> = { basic: 0, strong: 1, frontier: 2 };

export function tierOf(modelId: string): QualityTier {
  const tier = MODEL_TIERS[modelId];
  if (!tier) throw new Error(`No quality tier for model: ${modelId}`);
  return tier;
}

export function meetsTier(modelId: string, required: QualityTier): boolean {
  return TIER_RANK[tierOf(modelId)] >= TIER_RANK[required];
}

/**
 * The lowest tier that satisfies a quality need for a task type.
 * "Good enough" accepts a basic model only for classification/extraction,
 * where small models are routinely used; everywhere else it needs strong.
 */
export function requiredTier(quality: QualityNeed, taskType: TaskType): QualityTier {
  if (quality === "frontier") return "frontier";
  if (quality === "cheapest") return "basic";
  return taskType === "classification" ? "basic" : "strong";
}
