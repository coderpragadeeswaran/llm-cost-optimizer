import type { LeverId, WorkloadResult } from "@/engine/types";

export const LEVER_ORDER: LeverId[] = ["downgrade", "routing", "caching", "batch", "meterline"];

export interface Step {
  lever: LeverId;
  before: number;
  after: number;
}

/** Each lever as a step down from what the earlier levers left, in engine order. */
export function waterfallSteps(result: WorkloadResult): Step[] {
  let running = result.currentMonthly;
  return LEVER_ORDER.map((lever) => {
    const before = running;
    running -= result.savingsByLever[lever];
    return { lever, before, after: running };
  });
}
