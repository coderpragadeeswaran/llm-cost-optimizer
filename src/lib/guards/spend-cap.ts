/**
 * Daily spend counter for the intake LLM, in estimated USD.
 *
 * reserve() books the worst case before a call, so many calls at once can't
 * push past the cap together; settle() swaps that for the real cost after.
 * In memory for now (per server instance, resets on restart).
 */
export interface SpendCap {
  /** Books `worstCaseUsd` if it fits under today's cap. Returns false if not. */
  reserve(worstCaseUsd: number): boolean;
  /** Replaces a reservation with what the call really cost. */
  settle(reservedUsd: number, actualUsd: number): void;
  spentToday(): number;
}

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
    reserve(worstCaseUsd) {
      rollDay();
      if (spent + worstCaseUsd > capUsd) return false;
      spent += worstCaseUsd;
      return true;
    },
    settle(reservedUsd, actualUsd) {
      rollDay();
      spent = Math.max(0, spent - reservedUsd + actualUsd);
    },
    spentToday() {
      rollDay();
      return spent;
    },
  };
}
