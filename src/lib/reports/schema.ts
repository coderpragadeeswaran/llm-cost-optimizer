import { z } from "zod";
import { WorkloadLineSchema } from "@/lib/workload/schema";

export const MAX_REPORT_LINES = 20;

/** What the browser sends to save a report. Totals are worked out again on the server. */
export const SaveReportSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(MAX_REPORT_LINES),
  cacheHitRate: z.number().min(0).max(1),
});

export const SPEND_BANDS = ["under-1k", "1k-10k", "10k-50k", "over-50k"] as const;

export const LeadSchema = z.object({
  reportId: z.string().regex(/^[A-Za-z0-9_-]{16}$/),
  email: z.email().max(254),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsPriceAlerts: z.boolean(),
  wantsCall: z.boolean(),
  // Hidden field that people never see. Bots fill it in.
  website: z.string().max(0).optional(),
});

export type SaveReportInput = z.infer<typeof SaveReportSchema>;
export type LeadInput = z.infer<typeof LeadSchema>;
