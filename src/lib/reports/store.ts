import type { SupabaseClient } from "@supabase/supabase-js";
import { optimizeWorkload } from "@/engine/optimize";
import { DEFAULT_ASSUMPTIONS } from "@/engine/assumptions";
import type { WorkloadLine } from "@/engine/types";
import { SaveReportSchema, type LeadInput, type SaveReportInput } from "./schema";

export interface StoredReport {
  id: string;
  createdAt: string;
  lines: WorkloadLine[];
  cacheHitRate: number;
}

/** 12 random bytes as 16 URL-safe characters: short enough to share, too many to guess. */
export function newReportId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Buffer.from(bytes).toString("base64url");
}

export async function saveReport(client: SupabaseClient, input: SaveReportInput): Promise<string> {
  const result = optimizeWorkload(input.lines, { ...DEFAULT_ASSUMPTIONS, cacheHitRate: input.cacheHitRate });
  const id = newReportId();
  const { error } = await client.from("reports").insert({
    id,
    lines: input.lines,
    cache_hit_rate: input.cacheHitRate,
    current_monthly_usd: result.currentMonthly,
    optimised_monthly_usd: result.optimisedMonthly,
  });
  if (error) throw new Error(`Saving report failed: ${error.message}`);
  return id;
}

/** The public part of a report: workload and assumptions only. Leads live in their own table. */
export async function getReport(client: SupabaseClient, id: string): Promise<StoredReport | null> {
  const { data, error } = await client.from("reports").select("id, created_at, lines, cache_hit_rate").eq("id", id).maybeSingle();
  if (error) console.error("Loading report failed:", error.message);
  if (error || !data) return null;
  // Check stored data the same way as new input, in case the schema has moved on.
  const parsed = SaveReportSchema.safeParse({ lines: data.lines, cacheHitRate: Number(data.cache_hit_rate) });
  if (!parsed.success) return null;
  return { id: data.id, createdAt: data.created_at, ...parsed.data };
}

export async function saveLead(client: SupabaseClient, lead: LeadInput): Promise<void> {
  const { error } = await client.from("leads").insert({
    report_id: lead.reportId,
    email: lead.email,
    company: lead.company || null,
    role: lead.role || null,
    spend_band: lead.spendBand ?? null,
    wants_price_alerts: lead.wantsPriceAlerts,
    wants_call: lead.wantsCall,
  });
  if (error) throw new Error(`Saving lead failed: ${error.message}`);
}
