import { MODELS, getModel } from "@/data/pricing";
import { meetsTier, requiredTier, tierOf } from "@/data/tiers";
import { DEFAULT_ASSUMPTIONS, DEFAULT_EASY_SHARE } from "./assumptions";
import { cachedInputPerM, fitsPriceBand, monthlyListCost, requestCost } from "./cost";
import type {
  Assumptions,
  LeverId,
  LeverResult,
  LineResult,
  ModelOption,
  ModelPrice,
  QualityTier,
  WorkloadLine,
  WorkloadResult,
} from "./types";

/**
 * Lever order (fixed, see README "Cost engine"):
 * 1. downgrade  - picks the model, so later levers price the model we keep
 * 2. routing    - splits traffic between that model and a small one
 * 3. caching    - lowers input price on each model that still gets traffic
 * 4. batch      - discounts the deferrable share of what caching left
 * 5. meterline  - flat discount on the remaining list-price spend
 * Each lever's savings = cost before it - cost after it, so savings add up
 * exactly to current - optimised and nothing is counted twice.
 */

interface Segment {
  model: ModelPrice;
  requests: number;
  inputPerM: number;
  batchedShare: number;
}

function segmentCost(seg: Segment, line: WorkloadLine): number {
  const perRequest =
    (line.avgInputTokens * seg.inputPerM + line.avgOutputTokens * seg.model.outputPerM) /
    1_000_000;
  const batchDiscount = seg.batchedShare * (seg.model.batchDiscount ?? 0);
  return seg.requests * perRequest * (1 - batchDiscount);
}

function totalCost(segments: Segment[], line: WorkloadLine): number {
  return segments.reduce((sum, seg) => sum + segmentCost(seg, line), 0);
}

function cheapestMeeting(tier: QualityTier, line: WorkloadLine): ModelPrice[] {
  return MODELS.filter((m) => meetsTier(m.id, tier) && fitsPriceBand(m, line)).sort(
    (a, b) => requestCost(a, line) - requestCost(b, line),
  );
}

function validate(line: WorkloadLine): void {
  const shares = [line.cachedPrefixShare, line.batchableShare, line.easyShare ?? 0];
  if (shares.some((s) => s < 0 || s > 1)) {
    throw new Error(`Line ${line.id}: shares must be between 0 and 1`);
  }
  const counts = [line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens];
  if (counts.some((n) => n < 0 || !Number.isFinite(n))) {
    throw new Error(`Line ${line.id}: requests and tokens must be non-negative numbers`);
  }
}

export function optimizeLine(
  line: WorkloadLine,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): LineResult {
  validate(line);
  const current = getModel(line.modelId);
  const required = requiredTier(line.quality, line.taskType);
  const warnings: string[] = [];
  const levers: LeverResult[] = [];

  if (!fitsPriceBand(current, line)) {
    warnings.push(
      `${current.name} charges more above ${current.maxInputTokensAtThisPrice} input tokens; current cost is understated.`,
    );
  }
  if (!meetsTier(current.id, required)) {
    warnings.push(`${current.name} is below the ${required} tier this line asks for.`);
  }

  const candidates = cheapestMeeting(required, line);
  const topOptions: ModelOption[] = candidates.slice(0, 3).map((m) => ({
    modelId: m.id,
    tier: tierOf(m.id),
    monthlyCost: monthlyListCost(m, line),
  }));

  const record = (lever: LeverId, before: number, after: number, note: string) => {
    levers.push({ lever, savings: before - after, note });
  };

  const currentMonthly = monthlyListCost(current, line);

  // 1. Downgrade: only to a model that is cheaper and meets the tier.
  const best = candidates[0];
  const recommended =
    best && requestCost(best, line) < requestCost(current, line) ? best : current;
  let segments: Segment[] = [
    { model: recommended, requests: line.requestsPerMonth, inputPerM: recommended.inputPerM, batchedShare: 0 },
  ];
  let cost = totalCost(segments, line);
  record(
    "downgrade",
    currentMonthly,
    cost,
    recommended === current
      ? `${current.name} is already the cheapest ${required}-tier option.`
      : `${recommended.name} meets the ${required} tier at a lower price.`,
  );

  // 2. Routing: send the easy share to the cheapest basic model.
  const easyShare = line.easyShare ?? DEFAULT_EASY_SHARE[line.taskType];
  const small = cheapestMeeting("basic", line)[0];
  let routedModel: ModelPrice | null = null;
  if (
    line.quality !== "cheapest" &&
    easyShare > 0 &&
    small &&
    requestCost(small, line) < requestCost(recommended, line)
  ) {
    routedModel = small;
    const easyRequests = line.requestsPerMonth * easyShare;
    segments = [
      { ...segments[0]!, requests: line.requestsPerMonth - easyRequests },
      { model: small, requests: easyRequests, inputPerM: small.inputPerM, batchedShare: 0 },
    ];
  }
  let before = cost;
  cost = totalCost(segments, line);
  record(
    "routing",
    before,
    cost,
    routedModel
      ? `${Math.round(easyShare * 100)}% of requests go to ${routedModel.name}.`
      : "No routing: no cheaper small model, or this line already wants the cheapest.",
  );

  // 3. Caching: each model's own cache prices on the repeated prefix.
  segments = segments.map((seg) => {
    const cached = cachedInputPerM(seg.model, line.cachedPrefixShare, assumptions.cacheHitRate);
    return cached < seg.inputPerM ? { ...seg, inputPerM: cached } : seg;
  });
  before = cost;
  cost = totalCost(segments, line);
  record(
    "caching",
    before,
    cost,
    `${Math.round(line.cachedPrefixShare * 100)}% of input cached at a ${Math.round(assumptions.cacheHitRate * 100)}% hit rate.`,
  );

  // 4. Batch: providers apply the batch discount on top of cache prices.
  segments = segments.map((seg) =>
    seg.model.batchDiscount ? { ...seg, batchedShare: line.batchableShare } : seg,
  );
  before = cost;
  cost = totalCost(segments, line);
  record(
    "batch",
    before,
    cost,
    `${Math.round(line.batchableShare * 100)}% of requests sent through batch APIs where offered.`,
  );

  // 5. Meterline: flat discount on what is left.
  before = cost;
  cost = cost * (1 - assumptions.meterlineDiscount);
  record(
    "meterline",
    before,
    cost,
    `Meterline committed capacity: ${Math.round(assumptions.meterlineDiscount * 100)}% off list price.`,
  );

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: recommended.id,
    routedModelId: routedModel?.id ?? null,
    currentMonthly,
    optimisedMonthly: cost,
    levers,
    topOptions,
    warnings,
  };
}

export function optimizeWorkload(
  lines: WorkloadLine[],
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): WorkloadResult {
  const results = lines.map((line) => optimizeLine(line, assumptions));
  const savingsByLever: Record<LeverId, number> = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    meterline: 0,
  };
  for (const result of results) {
    for (const lever of result.levers) savingsByLever[lever.lever] += lever.savings;
  }
  return {
    lines: results,
    currentMonthly: results.reduce((sum, r) => sum + r.currentMonthly, 0),
    optimisedMonthly: results.reduce((sum, r) => sum + r.optimisedMonthly, 0),
    savingsByLever,
  };
}
