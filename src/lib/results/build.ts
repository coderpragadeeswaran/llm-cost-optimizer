import { DEFAULT_ASSUMPTIONS } from "@/engine/assumptions";
import { optimizeWorkload } from "@/engine/optimize";
import type { Assumptions, WorkloadLine, WorkloadResult } from "@/engine/types";
import { isBlank, toWorkloadLine, type DraftLine } from "@/lib/workload/draft";

export interface Results {
  workload: WorkloadResult;
  /** The engine lines, in the same order as workload.lines. */
  lines: WorkloadLine[];
  /** Lines the user started but left incomplete; they are left out of the totals. */
  skipped: number;
}

/** Runs the engine on every complete line. Null when no line is complete yet. */
export function buildResults(drafts: DraftLine[], cacheHitRate: number): Results | null {
  const lines: WorkloadLine[] = [];
  let skipped = 0;
  for (const draft of drafts) {
    const line = toWorkloadLine(draft);
    if (line) lines.push(line);
    else if (!isBlank(draft)) skipped += 1;
  }
  if (lines.length === 0) return null;
  const assumptions: Assumptions = { ...DEFAULT_ASSUMPTIONS, cacheHitRate };
  return { workload: optimizeWorkload(lines, assumptions), lines, skipped };
}
