import { describe, expect, it, vi } from "vitest";
import { createRateLimiter } from "@/lib/guards/rate-limit";
import { createSpendCap } from "@/lib/guards/spend-cap";
import type { ExtractResult } from "./extract";
import { handleIntake, MAX_INTAKE_CHARS, type IntakeDeps } from "./handle";

function deps(overrides: Partial<IntakeDeps> = {}): IntakeDeps {
  return {
    extract: async () => ({ ok: true, lines: [], costUsd: 0.0002 }),
    perMinute: createRateLimiter(5, 60_000),
    perDay: createRateLimiter(30, 86_400_000),
    spendCap: createSpendCap(1),
    worstCaseCallUsd: 0.0014,
    ...overrides,
  };
}

describe("handleIntake", () => {
  it("falls back to the form when AI is off (no key)", async () => {
    const res = await handleIntake({ text: "We send 10k chats a day to Sonnet" }, "1.1.1.1", deps({ extract: null }));
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ ok: false, fallback: true });
  });

  it("rejects text over the length limit without calling the model", async () => {
    const extract = vi.fn();
    const res = await handleIntake({ text: "x".repeat(MAX_INTAKE_CHARS + 1) }, "1.1.1.1", deps({ extract }));
    expect(res.status).toBe(413);
    expect(extract).not.toHaveBeenCalled();
  });

  it("rate-limits one IP and leaves others alone", async () => {
    const d = deps({ perMinute: createRateLimiter(2, 60_000) });
    const body = { text: "chat on haiku" };
    expect((await handleIntake(body, "a", d)).status).toBe(200);
    expect((await handleIntake(body, "a", d)).status).toBe(200);
    expect((await handleIntake(body, "a", d)).status).toBe(429);
    expect((await handleIntake(body, "b", d)).status).toBe(200);
  });

  it("stops calling the model once today's spend cap is reached", async () => {
    const extract = vi.fn(async (): Promise<ExtractResult> => ({ ok: true, lines: [], costUsd: 0.01 }));
    const d = deps({ extract, spendCap: createSpendCap(0.025), worstCaseCallUsd: 0.01 });
    const body = { text: "chat on haiku" };
    expect((await handleIntake(body, "a", d)).status).toBe(200);
    expect((await handleIntake(body, "b", d)).status).toBe(200);
    expect((await handleIntake(body, "c", d)).status).toBe(503);
    expect(extract).toHaveBeenCalledTimes(2);
  });

  it("turns a timeout into a fallback message", async () => {
    const d = deps({ extract: async () => ({ ok: false, kind: "timeout", costUsd: 0.0014 }) });
    const res = await handleIntake({ text: "chat on haiku" }, "a", d);
    expect(res.status).toBe(504);
    expect(res.body).toMatchObject({ fallback: true });
  });
});
