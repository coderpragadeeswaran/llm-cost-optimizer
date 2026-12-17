import { z } from "zod";
import { getModel } from "@/data/pricing";
import { monthlyListCost } from "@/engine/cost";
import type { WorkloadLine } from "@/engine/types";
import type { IntakeLine } from "@/lib/intake/validate";
import { QUALITY_NEEDS, TASK_TYPES } from "./options";
import { LINE_FIELDS, WorkloadLineSchema } from "./schema";

const maybeNumber = z.number().nullable();

/** A form line while the user is still typing: numbers may be blank, the model unpicked. */
export const DraftLineSchema = z.object({
  id: z.string(),
  modelId: z.string().nullable(),
  requestsPerMonth: maybeNumber,
  avgInputTokens: maybeNumber,
  avgOutputTokens: maybeNumber,
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_NEEDS),
  cachedPrefixShare: maybeNumber,
  batchableShare: maybeNumber,
  /** Routing split from the assumption ledger. null = the task type's default. */
  easyShare: z.number().nullable().optional(),
  /** Fields the intake model guessed; cleared field by field as the user edits. */
  inferred: z.array(z.enum(LINE_FIELDS)),
});

export type DraftLine = z.infer<typeof DraftLineSchema>;

export function emptyLine(id: string): DraftLine {
  return {
    id,
    modelId: null,
    requestsPerMonth: null,
    avgInputTokens: null,
    avgOutputTokens: null,
    taskType: "chat",
    quality: "good-enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
    inferred: [],
  };
}

export function fromIntake({ line, inferred }: IntakeLine): DraftLine {
  return { ...line, inferred };
}

/** The engine's line, or null while something is missing or out of range. */
export function toWorkloadLine(draft: DraftLine): WorkloadLine | null {
  const checked = WorkloadLineSchema.safeParse({ ...draft, easyShare: draft.easyShare ?? undefined });
  return checked.success ? checked.data : null;
}

export function listCostOf(draft: DraftLine): number | null {
  const line = toWorkloadLine(draft);
  return line ? monthlyListCost(getModel(line.modelId), line) : null;
}

export function isBlank(draft: DraftLine): boolean {
  return draft.modelId === null && draft.requestsPerMonth === null && draft.avgInputTokens === null;
}
