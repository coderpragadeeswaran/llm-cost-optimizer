import { afterEach, describe, expect, it, vi } from "vitest";

describe("db", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("switches saving off instead of crashing when SUPABASE_URL is mistyped", async () => {
    vi.stubEnv("SUPABASE_URL", "abcdxyz.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "sb_secret_test");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { db } = await import("./client");
    expect(db()).toBeNull();
  });
});
