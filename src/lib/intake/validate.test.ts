import { describe, expect, it } from "vitest";
import { parseIntakeOutput } from "./validate";

let n = 0;
const makeId = () => `line-${++n}`;

const goodLine = {
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 300_000,
  avgInputTokens: 1_200,
  avgOutputTokens: 300,
  taskType: "chat",
  quality: "good-enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
  inferred: ["quality", "cachedPrefixShare", "batchableShare"],
};

describe("parseIntakeOutput (LLM output validation)", () => {
  it("accepts a well-formed answer and keeps the inferred markers", () => {
    const result = parseIntakeOutput({ lines: [goodLine] }, makeId);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]?.line.modelId).toBe("gpt-6.2-sol");
    expect(result.lines[0]?.line.id).toMatch(/^line-/);
    expect(result.lines[0]?.inferred).toEqual(["quality", "cachedPrefixShare", "batchableShare"]);
  });

  it("rejects a share above 1 instead of clamping it", () => {
    const result = parseIntakeOutput({ lines: [{ ...goodLine, batchableShare: 40 }] }, makeId);
    expect(result).toEqual({ ok: false, reason: "A number was outside the allowed range." });
  });

  it("rejects negative or fractional request counts", () => {
    expect(parseIntakeOutput({ lines: [{ ...goodLine, requestsPerMonth: -5 }] }, makeId).ok).toBe(false);
    expect(parseIntakeOutput({ lines: [{ ...goodLine, requestsPerMonth: 10.5 }] }, makeId).ok).toBe(false);
  });

  it("rejects a model id that is not in the price list", () => {
    const result = parseIntakeOutput({ lines: [{ ...goodLine, modelId: "gpt-4o" }] }, makeId);
    expect(result.ok).toBe(false);
  });

  it("accepts a null model and marks it inferred so the user must pick one", () => {
    const result = parseIntakeOutput({ lines: [{ ...goodLine, modelId: null, inferred: [] }] }, makeId);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines[0]?.line.modelId).toBeNull();
    expect(result.lines[0]?.inferred).toContain("modelId");
  });

  it("rejects wrong shapes, empty answers and too many lines", () => {
    expect(parseIntakeOutput("not json", makeId).ok).toBe(false);
    expect(parseIntakeOutput({ workloads: [goodLine] }, makeId).ok).toBe(false);
    expect(parseIntakeOutput({ lines: [{ ...goodLine, taskType: "poetry" }] }, makeId).ok).toBe(false);
    expect(parseIntakeOutput({ lines: [] }, makeId)).toEqual({ ok: false, reason: "No workload was found in the text." });
    expect(parseIntakeOutput({ lines: Array(11).fill(goodLine) }, makeId).ok).toBe(false);
  });
});
