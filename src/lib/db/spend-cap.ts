import type { SupabaseClient } from "@supabase/supabase-js";
import type { SpendCap } from "@/lib/guards/spend-cap";

const today = (now: Date) => now.toISOString().slice(0, 10); // UTC date

/**
 * The daily LLM spend counter in Supabase, shared by every server instance.
 * If the database can't be reached, reserve() says no: better to switch the
 * AI box off for a moment than to spend without counting.
 */
export function createSupabaseSpendCap(client: SupabaseClient, capUsd: number, now: () => Date = () => new Date()): SpendCap {
  return {
    async reserve(worstCaseUsd) {
      const { data, error } = await client.rpc("reserve_llm_spend", { p_day: today(now()), amount: worstCaseUsd, cap: capUsd });
      if (error) console.error("Booking LLM spend failed:", error.message);
      return !error && data === true;
    },
    async settle(reservedUsd, actualUsd) {
      const { error } = await client.rpc("settle_llm_spend", { p_day: today(now()), reserved: reservedUsd, actual: actualUsd });
      if (error) console.error("Settling LLM spend failed:", error.message);
    },
    async spentToday() {
      const { data } = await client.from("llm_spend").select("spent_usd").eq("day", today(now())).maybeSingle();
      return Number(data?.spent_usd ?? 0);
    },
  };
}
