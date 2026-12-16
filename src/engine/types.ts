export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together";

export type QualityTier = "frontier" | "strong" | "basic";

export type TaskType =
  | "chat"
  | "classification" // classification and extraction
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityNeed = "frontier" | "good-enough" | "cheapest";

/** List prices in USD per 1M tokens, from the provider's official pricing page. */
export interface ModelPrice {
  id: string;
  provider: ProviderId;
  name: string;
  inputPerM: number;
  outputPerM: number;
  /** null when the provider lists no cache price for this model. */
  cacheReadPerM: number | null;
  /** null when cache writes cost the same as normal input. */
  cacheWritePerM: number | null;
  /** Fraction taken off by the provider's batch API, e.g. 0.5. null = no batch API. */
  batchDiscount: number | null;
  /** Prices above apply only up to this many input tokens per request. */
  maxInputTokensAtThisPrice?: number;
  sourceUrl: string;
  checkedOn: string;
}

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityNeed;
  /** Share of input tokens that is a repeated prefix (0..1). */
  cachedPrefixShare: number;
  /** Share of requests that can wait 24 hours (0..1). */
  batchableShare: number;
  /** Share of requests easy enough for a small model (0..1). Defaults by task type. */
  easyShare?: number;
}

export interface Assumptions {
  /** Share of prefix reads that hit the cache. */
  cacheHitRate: number;
  /** Meterline committed-capacity discount off list price. */
  meterlineDiscount: number;
}

export type LeverId = "downgrade" | "routing" | "caching" | "batch" | "meterline";

export interface LeverResult {
  lever: LeverId;
  /** Monthly USD saved by this lever, measured on what the earlier levers left. */
  savings: number;
  note: string;
}

export interface ModelOption {
  modelId: string;
  tier: QualityTier;
  monthlyCost: number;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  recommendedModelId: string;
  routedModelId: string | null;
  currentMonthly: number;
  optimisedMonthly: number;
  levers: LeverResult[];
  /** Up to 3 cheapest models that meet the quality need, at list price. */
  topOptions: ModelOption[];
  warnings: string[];
}

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  savingsByLever: Record<LeverId, number>;
}
