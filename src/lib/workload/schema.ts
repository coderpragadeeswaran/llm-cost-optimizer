import { z } from "zod";
import { MODELS } from "@/data/pricing";
import { QUALITY_NEEDS, TASK_TYPES } from "./options";

const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];

const share = z.number().min(0).max(1);
const count = z.number().int().nonnegative().max(1e12);

/** One workload line as the engine needs it. Used for the form and for checked LLM output. */
export const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  modelId: z.enum(MODEL_IDS),
  requestsPerMonth: count,
  avgInputTokens: count.max(10_000_000),
  avgOutputTokens: count.max(1_000_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_NEEDS),
  cachedPrefixShare: share,
  batchableShare: share,
  /** Share of easy requests routed to a small model. Missing = default for the task type. */
  easyShare: share.optional(),
});

export type WorkloadLineInput = z.infer<typeof WorkloadLineSchema>;

/** Fields the user fills in, i.e. every field except the internal id. */
export const LINE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "quality",
  "cachedPrefixShare",
  "batchableShare",
] as const;

export type LineField = (typeof LINE_FIELDS)[number];

export { MODEL_IDS };
