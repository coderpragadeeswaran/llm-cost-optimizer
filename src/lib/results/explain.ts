import { getModel } from "@/data/pricing";
import { tierOf } from "@/data/tiers";
import type { LeverId, LineResult, QualityTier } from "@/engine/types";

export const LEVER_LABELS: Record<LeverId, string> = {
  downgrade: "Model change",
  routing: "Routing",
  caching: "Prompt caching",
  batch: "Batch API",
  meterline: "Meterline 20%",
};

const TIER_RANK: Record<QualityTier, number> = { basic: 0, strong: 1, frontier: 2 };

/** What you might give up moving from one tier to another. */
export function tradeOff(from: QualityTier, to: QualityTier): string {
  if (TIER_RANK[to] >= TIER_RANK[from]) return "No drop in quality tier.";
  if (from === "frontier" && to === "strong") return "Weaker on long multi-step reasoning and the hardest edge cases.";
  if (from === "strong") return "Fine for simple, well-defined tasks; weaker on open-ended reasoning and long context.";
  return "A big step down: keep it to simple, well-defined tasks and spot-check the output.";
}

/** One sentence per line saying what changes and why. */
export function lineReason(line: LineResult): string {
  const current = getModel(line.currentModelId).name;
  const saved = line.currentMonthly - line.optimisedMonthly;
  const own = saved - (line.levers.find((l) => l.lever === "meterline")?.savings ?? 0);
  if (line.currentMonthly === 0) return "This line costs nothing at the volumes entered.";
  if (line.recommendedModelId !== line.currentModelId) {
    const next = getModel(line.recommendedModelId);
    return `${next.name} reaches the ${tierOf(next.id)} tier this work needs and costs less than ${current}.`;
  }
  if (own / line.currentMonthly < 0.05) return `${current} is already a good fit here, so only Meterline's discount applies.`;
  const best = [...line.levers]
    .filter((l) => l.lever !== "meterline")
    .sort((a, b) => b.savings - a.savings)[0];
  return `Keep ${current}; most of the saving comes from ${LEVER_LABELS[best!.lever].toLowerCase()}.`;
}
