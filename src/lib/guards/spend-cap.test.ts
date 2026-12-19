import { describe, expect, it } from "vitest";
import { createSpendCap } from "./spend-cap";

describe("createSpendCap", () => {
  it("swaps the booked worst case for the real cost, and resets at UTC midnight", async () => {
    let now = new Date("2026-12-17T23:59:00Z");
    const cap = createSpendCap(1, () => now);
    expect(await cap.reserve(0.6)).toBe(true);
    expect(await cap.reserve(0.6)).toBe(false);
    await cap.settle(0.6, 0.1);
    expect(await cap.spentToday()).toBeCloseTo(0.1);
    now = new Date("2026-12-18T00:01:00Z");
    expect(await cap.spentToday()).toBe(0);
  });
});
