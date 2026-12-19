"use client";

import { useMemo, useState } from "react";
import { buildResults } from "@/lib/results/build";
import { verdictOf } from "@/lib/results/verdict";
import type { Settings } from "@/lib/use-stored-lines";
import type { DraftLine } from "@/lib/workload/draft";
import { AssumptionLedger } from "./assumption-ledger";
import { GrowthSlider } from "./growth-slider";
import { LeadForm } from "./lead-form";
import { Invoice } from "./invoice";
import { Summary } from "./summary";
import { VerdictPanel } from "./verdict-panel";
import { Waterfall } from "./waterfall";

interface Props {
  drafts: DraftLine[];
  settings: Settings;
  onDraftsChange: (next: DraftLine[]) => void;
  onSettingsChange: (next: Settings) => void;
}

export function ResultsSection({ drafts, settings, onDraftsChange, onSettingsChange }: Props) {
  const [open, setOpen] = useState(false);
  const results = useMemo(() => buildResults(drafts, settings.cacheHitRate), [drafts, settings.cacheHitRate]);

  function reveal() {
    setOpen(true);
    // Wait a frame so the heading exists before moving focus to it.
    requestAnimationFrame(() => document.getElementById("results-title")?.focus());
  }

  if (!open || !results) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          onClick={reveal}
          disabled={!results}
          className="rounded-sm bg-ink px-5 py-3 text-lg font-semibold text-paper disabled:opacity-40"
        >
          Re-price my bill
        </button>
        {!results && <p className="text-sm text-ink-soft">Fill in at least one full line first.</p>}
      </div>
    );
  }

  const { workload, lines, skipped } = results;
  const replaceDraft = (next: DraftLine) => onDraftsChange(drafts.map((d) => (d.id === next.id ? next : d)));

  return (
    <section aria-labelledby="results-title" className="space-y-10">
      <div>
        <h2 id="results-title" tabIndex={-1} className="font-serif text-3xl">
          Your bill, re-priced
        </h2>
        {skipped > 0 && (
          <p className="mt-1 text-sm text-pen">
            {skipped === 1 ? "One line is" : `${skipped} lines are`} not finished, so {skipped === 1 ? "it is" : "they are"}{" "}
            left out below.
          </p>
        )}
      </div>
      <Summary result={workload} />
      <VerdictPanel result={workload} />
      <Invoice results={workload.lines} lines={lines} />
      <Waterfall result={workload} />
      <GrowthSlider current={workload.currentMonthly} optimised={workload.optimisedMonthly} />
      <AssumptionLedger
        drafts={drafts}
        pricedIds={lines.map((l) => l.id)}
        settings={settings}
        onDraftChange={replaceDraft}
        onSettingsChange={onSettingsChange}
      />
      <section id="lead-form" aria-labelledby="lead-title" className="border-t border-rule pt-4">
        <h3 id="lead-title" className="font-serif text-xl">
          {verdictOf(workload) === "already-efficient" ? "Tell me when prices drop for my stack" : "Keep this report"}
        </h3>
        <LeadForm lines={lines} cacheHitRate={settings.cacheHitRate} verdict={verdictOf(workload)} />
      </section>
    </section>
  );
}
