import { z } from "zod";
import { MODEL_IDS, WorkloadLineSchema, type LineField } from "@/lib/workload/schema";
import { IntakeOutputSchema, MAX_INTAKE_LINES } from "./schema";

// The engine's checks, except the model may be unknown (the user picks it in the form).
const ExtractedLineSchema = WorkloadLineSchema.extend({ modelId: z.enum(MODEL_IDS).nullable() });

/** A line pulled from plain English, ready for the user to review. */
export interface IntakeLine {
  line: z.infer<typeof ExtractedLineSchema>;
  /** Fields the model guessed. The form marks these "inferred". */
  inferred: LineField[];
}

export type IntakeParseResult =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; reason: string };

/**
 * Checks raw model output in code. Anything off (wrong shape, out-of-range
 * numbers, no lines, too many lines) rejects the whole answer, and the
 * caller falls back to the manual form. We never repair numbers silently.
 */
export function parseIntakeOutput(raw: unknown, makeId: () => string): IntakeParseResult {
  const shape = IntakeOutputSchema.safeParse(raw);
  if (!shape.success) return { ok: false, reason: "The answer did not match the expected shape." };

  const { lines } = shape.data;
  if (lines.length === 0) return { ok: false, reason: "No workload was found in the text." };
  if (lines.length > MAX_INTAKE_LINES) return { ok: false, reason: "Too many workload lines." };

  const result: IntakeLine[] = [];
  for (const { inferred, ...fields } of lines) {
    const checked = ExtractedLineSchema.safeParse({ ...fields, id: makeId() });
    if (!checked.success) return { ok: false, reason: "A number was outside the allowed range." };

    // A model we can't price comes back as null; the user picks one in the form.
    const markers = new Set(inferred);
    if (fields.modelId === null) markers.add("modelId");
    result.push({ line: checked.data, inferred: [...markers] });
  }
  return { ok: true, lines: result };
}
