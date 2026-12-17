import type { WorkloadResult } from "@/engine/types";

// Thresholds from the brief: under $50 a month is honest mode, over $1,000 a
// month puts Meterline up front.
export const HONEST_BELOW_USD = 50;
export const METERLINE_ABOVE_USD = 1000;

export type Verdict = "already-efficient" | "worth-a-call" | "some-savings";

/**
 * Meterline's 20% applies to any bill, so it would always "find" savings.
 * Honest mode looks only at what the user can save on their own.
 */
export function ownSavings(result: WorkloadResult): number {
  return result.currentMonthly - result.optimisedMonthly - result.savingsByLever.meterline;
}

export function totalSavings(result: WorkloadResult): number {
  return result.currentMonthly - result.optimisedMonthly;
}

export function verdictOf(result: WorkloadResult): Verdict {
  if (ownSavings(result) < HONEST_BELOW_USD) return "already-efficient";
  if (totalSavings(result) > METERLINE_ABOVE_USD) return "worth-a-call";
  return "some-savings";
}
