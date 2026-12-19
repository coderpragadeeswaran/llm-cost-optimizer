import type { RateLimiter } from "@/lib/guards/rate-limit";
import type { SpendCap } from "@/lib/guards/spend-cap";
import type { ExtractResult } from "./extract";
import type { IntakeLine } from "./validate";

export const MAX_INTAKE_CHARS = 1_000;

export type IntakeResponse =
  | { status: 200; body: { ok: true; lines: IntakeLine[] } }
  | { status: 400 | 413 | 429 | 502 | 503 | 504; body: { ok: false; fallback: true; message: string } };

export interface IntakeDeps {
  /** null when no LLM key is set: the app runs with AI off. */
  extract: ((text: string) => Promise<ExtractResult>) | null;
  perMinute: RateLimiter;
  perDay: RateLimiter;
  spendCap: SpendCap;
  worstCaseCallUsd: number;
}

function fail(status: Exclude<IntakeResponse["status"], 200>, message: string): IntakeResponse {
  return { status, body: { ok: false, fallback: true, message } };
}

/**
 * The whole intake decision, kept apart from Next.js so it can be tested.
 * Every failure carries fallback: true, and the page then opens the manual form.
 */
export async function handleIntake(body: unknown, ip: string, deps: IntakeDeps): Promise<IntakeResponse> {
  const text = typeof body === "object" && body !== null && "text" in body ? body.text : undefined;
  if (typeof text !== "string" || text.trim() === "") return fail(400, "Describe your usage in a sentence, or use the form.");
  if (text.length > MAX_INTAKE_CHARS) return fail(413, `Please keep it under ${MAX_INTAKE_CHARS} characters, or use the form.`);

  if (!deps.extract) return fail(503, "Plain-English input is switched off right now. The form below works the same.");
  if (!deps.perMinute.allow(ip) || !deps.perDay.allow(ip)) {
    return fail(429, "That's a lot of tries in a short time. Please use the form, or try again later.");
  }
  if (!(await deps.spendCap.reserve(deps.worstCaseCallUsd))) {
    return fail(503, "Plain-English input has reached today's limit. The form below works the same.");
  }

  const result = await deps.extract(text);
  await deps.spendCap.settle(deps.worstCaseCallUsd, result.costUsd);

  if (result.ok) return { status: 200, body: { ok: true, lines: result.lines } };
  if (result.kind === "timeout") return fail(504, "That took too long. Please fill in the form instead.");
  if (result.kind === "invalid") return fail(502, "I couldn't read a workload from that. Please fill in the form instead.");
  return fail(502, "Something went wrong reading that. Please fill in the form instead.");
}
