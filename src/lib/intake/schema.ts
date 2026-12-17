import { z } from "zod";
import { QUALITY_NEEDS, TASK_TYPES } from "@/lib/workload/options";
import { LINE_FIELDS, MODEL_IDS } from "@/lib/workload/schema";

export const MAX_INTAKE_LINES = 10;

// The shape we ask the model to return (sent as structured JSON output).
// Ranges are not part of it: structured output only guarantees the shape,
// so validate.ts checks every number again in code before we trust it.
export const IntakeOutputSchema = z.object({
  lines: z.array(
    z.object({
      // null when the text names a model we have no price for.
      modelId: z.enum(MODEL_IDS).nullable(),
      requestsPerMonth: z.number(),
      avgInputTokens: z.number(),
      avgOutputTokens: z.number(),
      taskType: z.enum(TASK_TYPES),
      quality: z.enum(QUALITY_NEEDS),
      cachedPrefixShare: z.number(),
      batchableShare: z.number(),
      // Fields the model guessed instead of reading them from the text.
      inferred: z.array(z.enum(LINE_FIELDS)),
    }),
  ),
});

export type IntakeOutput = z.infer<typeof IntakeOutputSchema>;
