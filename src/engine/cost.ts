import type { ModelPrice, WorkloadLine } from "./types";

const PER_MILLION = 1_000_000;

/** List-price cost of one request, with no caching or batch discount. */
export function requestCost(model: ModelPrice, line: WorkloadLine): number {
  return (
    (line.avgInputTokens * model.inputPerM + line.avgOutputTokens * model.outputPerM) /
    PER_MILLION
  );
}

export function monthlyListCost(model: ModelPrice, line: WorkloadLine): number {
  return requestCost(model, line) * line.requestsPerMonth;
}

/** True when the line's prompts fit within the model's listed price band. */
export function fitsPriceBand(model: ModelPrice, line: WorkloadLine): boolean {
  return (
    model.maxInputTokensAtThisPrice === undefined ||
    line.avgInputTokens <= model.maxInputTokensAtThisPrice
  );
}

/**
 * Average price per 1M input tokens once the repeated prefix is cached.
 * Hits pay the cache-read price; misses pay the cache-write price (or plain
 * input where the provider charges no write premium).
 */
export function cachedInputPerM(
  model: ModelPrice,
  prefixShare: number,
  hitRate: number,
): number {
  if (model.cacheReadPerM === null) return model.inputPerM;
  const missPrice = model.cacheWritePerM ?? model.inputPerM;
  const prefixPrice = hitRate * model.cacheReadPerM + (1 - hitRate) * missPrice;
  return (1 - prefixShare) * model.inputPerM + prefixShare * prefixPrice;
}
