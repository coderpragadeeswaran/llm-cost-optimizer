import { describe, expect, it } from "vitest";
import { emptyLine, type DraftLine } from "@/lib/workload/draft";
import { buildResults } from "./build";
import { lineReason, tradeOff } from "./explain";
import { twelveMonthSpend } from "./projection";
import { waterfallSteps } from "./waterfall";
import { ownSavings, totalSavings, verdictOf } from "./verdict";

function draft(overrides: Partial<DraftLine> = {}): DraftLine {
  return {
    ...emptyLine("a"),
    modelId: "claude-sonnet-5.5",
    requestsPerMonth: 1000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    ...overrides,
  };
}

describe("buildResults", () => {
  it("prices complete lines and counts the incomplete ones it skipped", () => {
    const results = buildResults([draft(), draft({ id: "b", avgInputTokens: null }), emptyLine("c")], 0.9);
    expect(results?.lines).toHaveLength(1);
    expect(results?.skipped).toBe(1); // the blank line is not counted
  });

  it("returns null until one line is complete", () => {
    expect(buildResults([emptyLine("a")], 0.9)).toBeNull();
  });

  it("feeds the edited cache hit rate into the engine", () => {
    const cached = { cachedPrefixShare: 0.8 };
    const low = buildResults([draft(cached)], 0.1)!.workload.optimisedMonthly;
    const high = buildResults([draft(cached)], 0.9)!.workload.optimisedMonthly;
    expect(high).toBeLessThan(low);
  });
});

describe("verdictOf", () => {
  it("goes to honest mode when only Meterline's discount would save money", () => {
    // Cheapest basic model already, nothing cacheable or batchable.
    const results = buildResults([draft({ modelId: "qwen3.5-9b", quality: "cheapest" })], 0.9)!;
    expect(ownSavings(results.workload)).toBeLessThan(50);
    expect(totalSavings(results.workload)).toBeGreaterThanOrEqual(0);
    expect(verdictOf(results.workload)).toBe("already-efficient");
  });

  it("puts Meterline up front above $1,000 a month in savings", () => {
    const big = draft({ modelId: "claude-fable-5.2", requestsPerMonth: 2_000_000 });
    expect(verdictOf(buildResults([big], 0.9)!.workload)).toBe("worth-a-call");
  });
});

describe("twelveMonthSpend", () => {
  it("is twelve flat months with no growth", () => {
    expect(twelveMonthSpend(100, 1)).toBeCloseTo(1200, 10);
  });

  it("averages the start and end level when traffic grows in a straight line", () => {
    // 1x to 3x averages 2x, so 12 months at an average of $200.
    expect(twelveMonthSpend(100, 3)).toBeCloseTo(2400, 10);
  });
});

describe("tradeOff", () => {
  it("says nothing is lost when the tier holds", () => {
    expect(tradeOff("strong", "strong")).toBe("No drop in quality tier.");
  });
});

describe("waterfallSteps", () => {
  it("steps down from the current bill and lands exactly on the optimised bill", () => {
    const { workload } = buildResults([draft({ modelId: "claude-fable-5.2", cachedPrefixShare: 0.6, batchableShare: 0.4 })], 0.9)!;
    const steps = waterfallSteps(workload);
    expect(steps[0]!.before).toBe(workload.currentMonthly);
    steps.slice(1).forEach((s, i) => expect(s.before).toBe(steps[i]!.after));
    expect(steps.at(-1)!.after).toBeCloseTo(workload.optimisedMonthly, 9);
  });
});

describe("edge cases", () => {
  it("handles a line with no traffic without dividing by zero", () => {
    const { workload } = buildResults([draft({ requestsPerMonth: 0 })], 0.9)!;
    expect(workload.currentMonthly).toBe(0);
    expect(verdictOf(workload)).toBe("already-efficient");
    expect(waterfallSteps(workload).every((s) => Number.isFinite(s.after))).toBe(true);
    expect(lineReason(workload.lines[0]!)).toBe("This line costs nothing at the volumes entered.");
  });

  it("leaves out a line with a negative number instead of pricing it", () => {
    const results = buildResults([draft(), draft({ id: "b", avgOutputTokens: -5 })], 0.9)!;
    expect(results.lines).toHaveLength(1);
    expect(results.skipped).toBe(1);
  });

  it("leaves out a line whose share is over 100%", () => {
    expect(buildResults([draft({ batchableShare: 1.5 })], 0.9)).toBeNull();
  });
});
