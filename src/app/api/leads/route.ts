import type { NextRequest } from "next/server";
import { db } from "@/lib/db/client";
import { sendReportEmail } from "@/lib/email/report-email";
import { createRateLimiter } from "@/lib/guards/rate-limit";
import { handleLead } from "@/lib/reports/handle";
import { getReport, saveLead } from "@/lib/reports/store";
import { clientIp, readJson, siteUrl } from "@/lib/request";

const perHour = createRateLimiter(10, 60 * 60_000);

export const maxDuration = 15;

export async function POST(request: NextRequest) {
  const client = db();
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const { status, body } = await handleLead(await readJson(request, 2_000), clientIp(request), {
    getReport: client ? (id) => getReport(client, id) : null,
    saveLead: (lead) => saveLead(client!, lead),
    sendEmail: resendKey && from ? (email) => sendReportEmail(email, resendKey, from) : null,
    limiter: perHour,
    siteUrl: siteUrl(request),
  });
  return Response.json(body, { status });
}
