import { describe, expect, it } from "vitest";
import { optimizeLine, optimizeWorkload } from "./optimize";
import type { LeverId, LineResult, WorkloadLine } from "./types";

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "test",
    modelId: "claude-sonnet-5.5",
    requestsPerMonth: 1000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    taskType: "chat",
    quality: "good-enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}

function savingsOf(result: LineResult, lever: LeverId): number {
  return result.levers.find((l) => l.lever === lever)!.savings;
}

describe("optimizeLine", () => {
  it("prices the current model from list prices", () => {
    // Sonnet 5.5: (1000 x $2 + 500 x $10) / 1M = $0.007 per request
    expect(optimizeLine(line()).currentMonthly).toBeCloseTo(7, 10);
  });

  it("downgrades to the cheapest model that meets the required tier", () => {
    const result = optimizeLine(line({ modelId: "gpt-6.3-astra" }));
    expect(result.recommendedModelId).toBe("gpt-6.1-terra");
    expect(result.topOptions.map((o) => o.modelId).slice(0, 2)).toEqual([
      "gpt-6.1-terra",
      "gemini-4-hydrogen",
    ]);
    expect(result.topOptions.every((o) => o.tier !== "basic")).toBe(true);
  });

  it("keeps a frontier line on frontier models", () => {
    const result = optimizeLine(line({ modelId: "gemini-4-neon", quality: "frontier" }));
    expect(result.recommendedModelId).toBe("gemini-4-neon");
    expect(savingsOf(result, "downgrade")).toBe(0);
  });

  it("prices caching on the recommended model, not the replaced one", () => {
    const result = optimizeLine(
      line({
        modelId: "gpt-6.3-astra",
        avgInputTokens: 10_000,
        avgOutputTokens: 0,
        cachedPrefixShare: 0.8,
        easyShare: 0,
      }),
    );
    // Terra after downgrade: $10.00/month uncached.
    // Prefix price = 0.9 x $0.05 + 0.1 x $1.25 = $0.17; blended = 0.2 x $1 + 0.8 x $0.17 = $0.336
    // Cached cost $3.36, so caching saves $6.64 (Astra's cache would wrongly claim $53.12).
    expect(savingsOf(result, "caching")).toBeCloseTo(6.64, 10);
  });

  it("routes the easy share to the cheapest small model", () => {
    const result = optimizeLine(line());
    // Terra $3.50 -> 70% Terra ($2.45) + 30% Ministral 3B ($0.045) = $2.495
    expect(result.routedModelId).toBe("ministral-3-3b");
    expect(savingsOf(result, "downgrade")).toBeCloseTo(3.5, 10);
    expect(savingsOf(result, "routing")).toBeCloseTo(1.005, 10);
    expect(result.optimisedMonthly).toBeCloseTo(2.495 * 0.8, 10);
  });

  it("gives no batch savings for a provider without a batch API", () => {
    // A frontier need on DeepSeek: the engine never upgrades, so the line stays put.
    const result = optimizeLine(
      line({ modelId: "deepseek-v4.1-flash", quality: "frontier", batchableShare: 1, easyShare: 0 }),
    );
    expect(result.recommendedModelId).toBe("deepseek-v4.1-flash");
    expect(savingsOf(result, "batch")).toBe(0);
    expect(result.warnings.join(" ")).toMatch(/below the frontier tier/);
  });

  it("finds only the Meterline discount when a line is already optimal", () => {
    const result = optimizeLine(line({ modelId: "ministral-3-3b", quality: "cheapest" }));
    expect(savingsOf(result, "downgrade")).toBe(0);
    expect(savingsOf(result, "routing")).toBe(0);
    expect(savingsOf(result, "caching")).toBe(0);
    expect(savingsOf(result, "batch")).toBe(0);
    expect(savingsOf(result, "meterline")).toBeCloseTo(result.currentMonthly * 0.2, 10);
  });

  it("rejects shares outside 0..1 and unknown models", () => {
    expect(() => optimizeLine(line({ batchableShare: 1.5 }))).toThrow(/between 0 and 1/);
    expect(() => optimizeLine(line({ modelId: "gpt-2" }))).toThrow(/Unknown model/);
  });
});

describe("no double counting", () => {
  const busyLine = line({
    modelId: "claude-fable-5.2",
    requestsPerMonth: 200_000,
    avgInputTokens: 4000,
    avgOutputTokens: 600,
    cachedPrefixShare: 0.7,
    batchableShare: 0.4,
  });

  it("lever savings add up exactly to current minus optimised", () => {
    const result = optimizeLine(busyLine);
    const total = result.levers.reduce((sum, l) => sum + l.savings, 0);
    expect(result.levers.map((l) => l.lever)).toEqual([
      "downgrade",
      "routing",
      "caching",
      "batch",
      "meterline",
    ]);
    expect(result.levers.every((l) => l.savings >= 0)).toBe(true);
    expect(total).toBeCloseTo(result.currentMonthly - result.optimisedMonthly, 6);
  });

  it("matches a hand calculation of the chained levers", () => {
    // Downgrade Fable -> Terra; route 30% to Ministral 3B (no cache price);
    // Terra input = 0.3 x $1 + 0.7 x $0.17 = $0.419/M; 40% batched at 50% off.
    // Terra: 140,000 x (4000 x 0.419 + 600 x 5) / 1M x 0.8 = $523.712
    // Ministral: 60,000 x (4000 x 0.1 + 600 x 0.1) / 1M x 0.8 = $22.08
    // Meterline: ($523.712 + $22.08) x 0.8 = $436.6336
    expect(optimizeLine(busyLine).optimisedMonthly).toBeCloseTo(436.6336, 6);
  });

  it("workload totals equal the sum of its lines", () => {
    const lines = [busyLine, line({ id: "b", modelId: "gpt-6.2-sol", taskType: "code" })];
    const workload = optimizeWorkload(lines);
    const leverTotal = Object.values(workload.savingsByLever).reduce((a, b) => a + b, 0);
    expect(leverTotal).toBeCloseTo(workload.currentMonthly - workload.optimisedMonthly, 6);
  });
});
