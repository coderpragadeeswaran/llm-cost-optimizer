import type { Assumptions, TaskType } from "./types";

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  // Assumption, editable: a stable system prompt reused within the cache TTL
  // mostly hits. 0.9 leaves room for cold starts and TTL expiry.
  cacheHitRate: 0.9,
  // From the assignment brief: Meterline sells committed capacity at 20% off list.
  meterlineDiscount: 0.2,
};

// Assumption, editable: share of requests a small model can handle without a
// visible quality drop. No public source gives these; they are our estimates,
// lower where tasks need multi-step reasoning. Shown in the assumption ledger.
export const DEFAULT_EASY_SHARE: Record<TaskType, number> = {
  classification: 0.5,
  chat: 0.3,
  summarisation: 0.3,
  rag: 0.3,
  code: 0.15,
  agentic: 0.1,
};
