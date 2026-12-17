import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getModel } from "@/data/pricing";
import { buildIntakeSystemPrompt, buildIntakeUserMessage } from "./prompt";
import { IntakeOutputSchema } from "./schema";
import { parseIntakeOutput, type IntakeLine } from "./validate";

// Cheapest Anthropic model with structured JSON output (see BUILD_LOG / PROMPTS.md).
const API_MODEL = "claude-haiku-5-5";
const PRICE = getModel("claude-haiku-5.5");

export const INTAKE_TIMEOUT_MS = 8_000;
export const INTAKE_MAX_OUTPUT_TOKENS = 2_000;
/** Upper bound for the system prompt, schema and the longest allowed text. */
const MAX_INPUT_TOKENS_ESTIMATE = 4_000;

export function costUsd(inputTokens: number, outputTokens: number): number {
  return (inputTokens * PRICE.inputPerM + outputTokens * PRICE.outputPerM) / 1_000_000;
}

/** What one call can cost at most. The spend cap books this before calling. */
export const WORST_CASE_CALL_USD = costUsd(MAX_INPUT_TOKENS_ESTIMATE, INTAKE_MAX_OUTPUT_TOKENS);

export type ExtractResult =
  | { ok: true; lines: IntakeLine[]; costUsd: number }
  | { ok: false; kind: "timeout" | "invalid" | "error"; costUsd: number };

export async function extractWorkload(text: string, apiKey: string): Promise<ExtractResult> {
  const client = new Anthropic({ apiKey, maxRetries: 0 });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), INTAKE_TIMEOUT_MS);

  try {
    const response = await client.messages.parse(
      {
        model: API_MODEL,
        max_tokens: INTAKE_MAX_OUTPUT_TOKENS,
        system: buildIntakeSystemPrompt(),
        messages: [{ role: "user", content: buildIntakeUserMessage(text) }],
        output_config: { effort: "low", format: zodOutputFormat(IntakeOutputSchema) },
      },
      { signal: controller.signal },
    );
    const spent = costUsd(response.usage.input_tokens, response.usage.output_tokens);

    // A refusal or a cut-off answer is not something to show the user.
    if (response.stop_reason !== "end_turn" || response.parsed_output === null) {
      return { ok: false, kind: "invalid", costUsd: spent };
    }
    const parsed = parseIntakeOutput(response.parsed_output, () => crypto.randomUUID());
    return parsed.ok
      ? { ok: true, lines: parsed.lines, costUsd: spent }
      : { ok: false, kind: "invalid", costUsd: spent };
  } catch (error) {
    // We don't know the real usage of a failed call, so the caller keeps the worst case booked.
    if (error instanceof Anthropic.APIUserAbortError) return { ok: false, kind: "timeout", costUsd: WORST_CASE_CALL_USD };
    return { ok: false, kind: "error", costUsd: WORST_CASE_CALL_USD };
  } finally {
    clearTimeout(timer);
  }
}
