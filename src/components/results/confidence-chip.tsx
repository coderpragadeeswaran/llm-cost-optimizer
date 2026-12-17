import { TIER_SOURCE_URL } from "@/data/tiers";
import type { QualityTier } from "@/engine/types";

export function ConfidenceChip({ tier }: { tier: QualityTier }) {
  return (
    <a
      href={TIER_SOURCE_URL}
      target="_blank"
      rel="noreferrer"
      className="inline-block rounded-sm border border-ink-soft px-1.5 text-xs uppercase tracking-wide text-ink-soft hover:border-ink hover:text-ink"
      title="Tier from the Artificial Analysis Intelligence Index. See MODEL_TIERS.md for each call."
    >
      {tier} tier · source
    </a>
  );
}
