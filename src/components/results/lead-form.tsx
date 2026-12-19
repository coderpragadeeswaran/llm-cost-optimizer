"use client";

import { useState, type FormEvent } from "react";
import type { WorkloadLine } from "@/engine/types";
import type { Verdict } from "@/lib/results/verdict";
import { SPEND_BANDS } from "@/lib/reports/schema";

const BAND_LABELS: Record<(typeof SPEND_BANDS)[number], string> = {
  "under-1k": "Under $1,000 a month",
  "1k-10k": "$1,000 to $10,000",
  "10k-50k": "$10,000 to $50,000",
  "over-50k": "Over $50,000",
};

type State = { kind: "idle" | "saving" } | { kind: "done"; url: string; emailed: boolean | null } | { kind: "error"; message: string };

interface Props {
  lines: WorkloadLine[];
  cacheHitRate: number;
  verdict: Verdict;
}

async function post(path: string, body: unknown): Promise<{ ok: boolean; message?: string; id?: string; url?: string; emailed?: boolean }> {
  try {
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await response.json();
  } catch {
    return { ok: false, message: "Couldn't reach the server. Check your connection and try again." };
  }
}

const inputClass = "mt-1 w-full rounded-sm border border-rule bg-white/70 px-2 py-2 text-base";

export function LeadForm({ lines, cacheHitRate, verdict }: Props) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const alertsOnly = verdict === "already-efficient";

  async function saveReport() {
    const saved = await post("/api/reports", { lines, cacheHitRate });
    if (!saved.ok || !saved.id || !saved.url) throw new Error(saved.message ?? "Couldn't save the report.");
    return { id: saved.id, url: saved.url };
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState({ kind: "saving" });
    try {
      const report = await saveReport();
      const lead = await post("/api/leads", {
        reportId: report.id,
        email: String(form.get("email") ?? "").trim(),
        company: String(form.get("company") ?? "") || undefined,
        role: String(form.get("role") ?? "") || undefined,
        spendBand: String(form.get("spendBand") ?? "") || undefined,
        wantsPriceAlerts: alertsOnly || form.get("wantsPriceAlerts") === "on",
        wantsCall: form.get("wantsCall") === "on",
        website: String(form.get("website") ?? "") || undefined,
      });
      if (!lead.ok) throw new Error(lead.message ?? "Couldn't save your details.");
      setState({ kind: "done", url: report.url, emailed: lead.emailed ?? null });
    } catch (error) {
      setState({ kind: "error", message: error instanceof Error ? error.message : "Something went wrong." });
    }
  }

  async function linkOnly() {
    setState({ kind: "saving" });
    try {
      const report = await saveReport();
      setState({ kind: "done", url: report.url, emailed: null });
    } catch (error) {
      setState({ kind: "error", message: error instanceof Error ? error.message : "Something went wrong." });
    }
  }

  if (state.kind === "done") {
    return (
      <div role="status" className="space-y-2">
        <p>
          {state.emailed === true && "Sent. The link is in your inbox too. "}
          {state.emailed === false && "Saved. The email couldn't be sent just now, so keep this link. "}
          Anyone with this link can see the models, volumes and savings, but not your email or company.
        </p>
        <p className="flex flex-wrap items-center gap-2">
          <a href={state.url} className="figures break-all underline underline-offset-2">
            {state.url}
          </a>
          <button type="button" onClick={() => navigator.clipboard?.writeText(state.url)} className="rounded-sm border border-ink px-2 py-1 text-sm">
            Copy link
          </button>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" aria-describedby="lead-help">
      <p id="lead-help" className="text-sm text-ink-soft">
        {alertsOnly
          ? "Leave your email and we'll write when a model in your stack gets cheaper. Nothing else."
          : "Get a link to this report by email. Company and role are optional."}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="lead-email" className="text-sm text-ink-soft">
            Email
          </label>
          <input id="lead-email" name="email" type="email" required autoComplete="email" className={inputClass} />
        </div>
        {!alertsOnly && (
          <>
            <div>
              <label htmlFor="lead-company" className="text-sm text-ink-soft">
                Company, optional
              </label>
              <input id="lead-company" name="company" maxLength={120} autoComplete="organization" className={inputClass} />
            </div>
            <div>
              <label htmlFor="lead-role" className="text-sm text-ink-soft">
                Role, optional
              </label>
              <input id="lead-role" name="role" maxLength={120} autoComplete="organization-title" className={inputClass} />
            </div>
            <div>
              <label htmlFor="lead-band" className="text-sm text-ink-soft">
                Monthly LLM spend, optional
              </label>
              <select id="lead-band" name="spendBand" defaultValue="" className={inputClass}>
                <option value="">Prefer not to say</option>
                {SPEND_BANDS.map((b) => (
                  <option key={b} value={b}>
                    {BAND_LABELS[b]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 self-end text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="wantsPriceAlerts" /> Tell me when prices drop for my stack
              </label>
              {verdict === "worth-a-call" && (
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="wantsCall" /> I&apos;d like a call with Meterline
                </label>
              )}
            </div>
          </>
        )}
        {/* Hidden from people; bots tend to fill it in. */}
        <div aria-hidden="true" className="hidden">
          <label htmlFor="lead-website">Website</label>
          <input id="lead-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state.kind === "saving"} className="rounded-sm bg-ink px-4 py-2 font-semibold text-paper disabled:opacity-50">
          {alertsOnly ? "Tell me when prices drop" : "Email me the report"}
        </button>
        {!alertsOnly && (
          <button type="button" onClick={linkOnly} disabled={state.kind === "saving"} className="text-sm underline underline-offset-2">
            Just give me a share link
          </button>
        )}
      </div>
      {state.kind === "error" && (
        <p role="alert" className="text-sm text-pen">
          {state.message}
        </p>
      )}
    </form>
  );
}
