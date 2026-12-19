import type { NextRequest } from "next/server";
import { db } from "@/lib/db/client";
import { createRateLimiter } from "@/lib/guards/rate-limit";
import { handleSaveReport } from "@/lib/reports/handle";
import { saveReport } from "@/lib/reports/store";
import { clientIp, readJson, siteUrl } from "@/lib/request";

const perHour = createRateLimiter(20, 60 * 60_000);

export async function POST(request: NextRequest) {
  const client = db();
  const { status, body } = await handleSaveReport(await readJson(request, 20_000), clientIp(request), {
    save: client ? (input) => saveReport(client, input) : null,
    limiter: perHour,
    siteUrl: siteUrl(request),
  });
  return Response.json(body, { status });
}
