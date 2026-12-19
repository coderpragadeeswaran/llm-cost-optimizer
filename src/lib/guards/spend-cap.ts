/**
 * Daily spend counter for the intake LLM, in estimated USD.
 *
 * reserve() books the worst case before a call, so many calls at once can't
 * push past the cap together; settle() swaps that for the real cost after.
 * Async so the same interface fits the in-memory counter below and the shared
 * Supabase counter in supabase-spend-cap.ts.
 */
export interface SpendCap {
  /** Books `worstCaseUsd` if it fits under today's cap. Returns false if not. */
  reserve(worstCaseUsd: number): Promise<boolean>;
  /** Replaces a reservation with what the call really cost. */
  settle(reservedUsd: number, actualUsd: number): Promise<void>;
  spentToday(): Promise<number>;
}

/** Per server instance and lost on restart. Used when Supabase isn't set up. */
export function createSpendCap(capUsd: number, now: () => Date = () => new Date()): SpendCap {
  let day = "";
  let spent = 0;

  function rollDay() {
    const today = now().toISOString().slice(0, 10); // UTC date
    if (today !== day) {
      day = today;
      spent = 0;
    }
  }

  return {
    async reserve(worstCaseUsd) {
      rollDay();
      if (spent + worstCaseUsd > capUsd) return false;
      spent += worstCaseUsd;
      return true;
    },
    async settle(reservedUsd, actualUsd) {
      rollDay();
      spent = Math.max(0, spent - reservedUsd + actualUsd);
    },
    async spentToday() {
      rollDay();
      return spent;
    },
  };
}
