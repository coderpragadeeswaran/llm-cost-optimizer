import { describe, expect, it, vi } from "vitest";
import { createRateLimiter } from "@/lib/guards/rate-limit";
import { handleLead, handleSaveReport } from "./handle";
import type { StoredReport } from "./store";

const line = {
  id: "a",
  modelId: "claude-sonnet-5.5",
  requestsPerMonth: 1000,
  avgInputTokens: 1000,
  avgOutputTokens: 500,
  taskType: "chat",
  quality: "good-enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
};
const report: StoredReport = { id: "abcdefghijklmnop", createdAt: "2026-12-17T00:00:00Z", lines: [line as StoredReport["lines"][number]], cacheHitRate: 0.9 };
const limiter = () => createRateLimiter(100, 60_000);
const lead = { reportId: report.id, email: "a@example.com", wantsPriceAlerts: false, wantsCall: false };

describe("handleSaveReport", () => {
  it("saves a valid workload and returns its public link", async () => {
    const reply = await handleSaveReport({ lines: [line], cacheHitRate: 0.9 }, "ip", {
      save: async () => report.id,
      limiter: limiter(),
      siteUrl: "https://example.com",
    });
    expect(reply.body).toEqual({ ok: true, id: report.id, url: `https://example.com/r/${report.id}` });
  });

  it("refuses a line with out-of-range numbers instead of storing it", async () => {
    const save = vi.fn();
    const reply = await handleSaveReport({ lines: [{ ...line, batchableShare: 3 }], cacheHitRate: 0.9 }, "ip", { save, limiter: limiter(), siteUrl: "" });
    expect(reply.status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });

  it("says saving is off when there is no database", async () => {
    const reply = await handleSaveReport({ lines: [line], cacheHitRate: 0.9 }, "ip", { save: null, limiter: limiter(), siteUrl: "" });
    expect(reply.status).toBe(503);
  });
});

describe("handleLead", () => {
  const deps = (overrides = {}) => ({
    getReport: async (id: string) => (id === report.id ? report : null),
    saveLead: vi.fn(async () => {}),
    sendEmail: vi.fn(async () => true),
    limiter: limiter(),
    siteUrl: "https://example.com",
    ...overrides,
  });

  it("saves the lead and emails the report link without the company name", async () => {
    const d = deps();
    const reply = await handleLead({ ...lead, company: "Acme" }, "ip", d);
    expect(reply.body).toMatchObject({ ok: true, emailed: true });
    expect(d.saveLead).toHaveBeenCalledOnce();
    expect(JSON.stringify(d.sendEmail.mock.calls)).not.toContain("Acme");
  });

  it("keeps nothing when the hidden bot field is filled", async () => {
    const d = deps();
    const reply = await handleLead({ ...lead, website: "spam.example" }, "ip", d);
    expect(reply.status).toBe(200);
    expect(d.saveLead).not.toHaveBeenCalled();
  });

  it("still saves the lead when email isn't set up", async () => {
    const d = deps({ sendEmail: null });
    const reply = await handleLead(lead, "ip", d);
    expect(reply.body).toMatchObject({ ok: true, emailed: false });
    expect(d.saveLead).toHaveBeenCalledOnce();
  });

  it("rejects a lead for a report that doesn't exist", async () => {
    const reply = await handleLead({ ...lead, reportId: "zzzzzzzzzzzzzzzz" }, "ip", deps());
    expect(reply.status).toBe(404);
  });
});
