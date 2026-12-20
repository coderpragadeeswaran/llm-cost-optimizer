import { optimizeWorkload } from "@/engine/optimize";
import { DEFAULT_ASSUMPTIONS } from "@/engine/assumptions";
import type { RateLimiter } from "@/lib/guards/rate-limit";
import type { ReportEmail } from "@/lib/email/report-email";
import { LeadSchema, SaveReportSchema, type LeadInput, type SaveReportInput } from "./schema";
import type { StoredReport } from "./store";

interface Reply {
  status: number;
  body: { ok: true; id?: string; url?: string; emailed?: boolean } | { ok: false; message: string };
}

const fail = (status: number, message: string): Reply => ({ status, body: { ok: false, message } });
const OFF = "Saving reports isn't set up on this server yet. Your workload is still saved in this browser.";

export const reportUrl = (siteUrl: string, id: string) => `${siteUrl}/r/${id}`;

export interface SaveDeps {
  /** null when Supabase isn't configured. */
  save: ((input: SaveReportInput) => Promise<string>) | null;
  limiter: RateLimiter;
  siteUrl: string;
}

export async function handleSaveReport(body: unknown, ip: string, deps: SaveDeps): Promise<Reply> {
  if (!deps.save) return fail(503, OFF);
  if (!deps.limiter.allow(ip)) return fail(429, "That's a lot of reports in a short time. Please try again later.");
  const parsed = SaveReportSchema.safeParse(body);
  if (!parsed.success) return fail(400, "That workload doesn't look complete. Check every line, then try again.");
  try {
    const id = await deps.save(parsed.data);
    return { status: 200, body: { ok: true, id, url: reportUrl(deps.siteUrl, id) } };
  } catch (error) {
    // The visitor gets a plain message; the real reason goes to the server logs.
    console.error("Saving report failed:", error);
    return fail(502, "Couldn't save the report just now. Please try again in a minute.");
  }
}

export interface LeadDeps {
  getReport: ((id: string) => Promise<StoredReport | null>) | null;
  saveLead: (lead: LeadInput) => Promise<void>;
  /** null when Resend isn't configured: the lead is still saved. */
  sendEmail: ((email: ReportEmail) => Promise<boolean>) | null;
  limiter: RateLimiter;
  siteUrl: string;
}

export async function handleLead(body: unknown, ip: string, deps: LeadDeps): Promise<Reply> {
  if (!deps.getReport) return fail(503, OFF);
  if (!deps.limiter.allow(ip)) return fail(429, "That's a lot of tries in a short time. Please try again later.");
  const parsed = LeadSchema.safeParse(body);
  if (!parsed.success) {
    // A filled hidden field means a bot. Say yes and keep nothing.
    if (typeof body === "object" && body !== null && "website" in body && body.website) return { status: 200, body: { ok: true } };
    return fail(400, "Please check your email address.");
  }
  const report = await deps.getReport(parsed.data.reportId);
  if (!report) return fail(404, "That report doesn't exist any more. Please save it again.");

  try {
    await deps.saveLead(parsed.data);
  } catch (error) {
    console.error("Saving lead failed:", error);
    return fail(502, "Couldn't save your details just now. Please try again in a minute.");
  }

  const url = reportUrl(deps.siteUrl, report.id);
  if (!deps.sendEmail) return { status: 200, body: { ok: true, url, emailed: false } };
  const totals = optimizeWorkload(report.lines, { ...DEFAULT_ASSUMPTIONS, cacheHitRate: report.cacheHitRate });
  const emailed = await deps.sendEmail({
    to: parsed.data.email,
    reportUrl: url,
    currentMonthly: totals.currentMonthly,
    optimisedMonthly: totals.optimisedMonthly,
  });
  return { status: 200, body: { ok: true, url, emailed } };
}
