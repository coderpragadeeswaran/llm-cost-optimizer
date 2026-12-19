import type { NextRequest } from "next/server";
import { createRateLimiter } from "@/lib/guards/rate-limit";
import { db } from "@/lib/db/client";
import { createSupabaseSpendCap } from "@/lib/db/spend-cap";
import { createSpendCap } from "@/lib/guards/spend-cap";
import { extractWorkload, WORST_CASE_CALL_USD } from "@/lib/intake/extract";
import { handleIntake, MAX_INTAKE_CHARS } from "@/lib/intake/handle";
import { clientIp } from "@/lib/request";

// The brief allows at most $5 a day on the LLM key; we default well under it.
const HARD_DAILY_CAP_USD = 5;
const dailyCapUsd = Math.min(Number(process.env.INTAKE_DAILY_CAP_USD) || 2, HARD_DAILY_CAP_USD);

// Module scope: shared by requests on this server instance.
const perMinute = createRateLimiter(5, 60_000);
const perDay = createRateLimiter(30, 24 * 60 * 60_000);
// Shared counter in Supabase when it's set up, otherwise one per server instance.
const supabase = db();
const spendCap = supabase ? createSupabaseSpendCap(supabase, dailyCapUsd) : createSpendCap(dailyCapUsd);

export const maxDuration = 15;

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const ip = clientIp(request);
  const raw = await request.text();
  // Refuse oversized bodies before parsing; the text limit itself is checked in handleIntake.
  if (raw.length > MAX_INTAKE_CHARS * 4) {
    return Response.json({ ok: false, fallback: true, message: "That's too long. Please use the form." }, { status: 413 });
  }
  const body: unknown = (() => {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  })();

  const { status, body: payload } = await handleIntake(body, ip, {
    extract: apiKey ? (text) => extractWorkload(text, apiKey) : null,
    perMinute,
    perDay,
    spendCap,
    worstCaseCallUsd: WORST_CASE_CALL_USD,
  });
  return Response.json(payload, { status });
}
