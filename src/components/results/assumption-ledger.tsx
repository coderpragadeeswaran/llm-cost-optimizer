"use client";

import { getModel } from "@/data/pricing";
import { DEFAULT_ASSUMPTIONS, DEFAULT_EASY_SHARE } from "@/engine/assumptions";
import type { Settings } from "@/lib/use-stored-lines";
import type { DraftLine } from "@/lib/workload/draft";
import type { LineField } from "@/lib/workload/schema";

type Source = "inferred" | "you entered" | "default";

const BADGE_STYLE: Record<Source, string> = {
  inferred: "border-pen text-pen",
  "you entered": "border-ink text-ink",
  default: "border-ink-soft text-ink-soft",
};

function Badge({ source }: { source: Source }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-sm border px-1 text-[0.7rem] font-semibold uppercase tracking-wide ${BADGE_STYLE[source]}`}>
      {source}
    </span>
  );
}

interface RowProps {
  id: string;
  label: string;
  value: number;
  source: Source;
  /** Shares are stored 0..1 and shown as percentages. */
  percent?: boolean;
  why?: string;
  onChange: (value: number) => void;
}

function Row({ id, label, value, source, percent, why, onChange }: RowProps) {
  const shown = percent ? Math.round(value * 1000) / 10 : value;
  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-t border-rule py-2">
      <label htmlFor={id} className="text-sm">
        {label} <Badge source={source} />
        {why && <span className="block text-xs text-ink-soft">{why}</span>}
      </label>
      <span className="flex items-center gap-1">
        <input
          id={id}
          type="number"
          min={0}
          max={percent ? 100 : undefined}
          className="figures w-24 rounded-sm sm:w-28 border border-rule bg-white/70 px-2 py-1 text-right"
          value={shown}
          onChange={(e) => {
            if (e.target.value === "") return;
            const n = Number(e.target.value);
            if (Number.isFinite(n) && n >= 0) onChange(percent ? Math.min(n, 100) / 100 : n);
          }}
        />
        <span className="w-4 text-sm text-ink-soft">{percent ? "%" : ""}</span>
      </span>
    </li>
  );
}

interface Props {
  drafts: DraftLine[];
  /** Ids of the lines that made it into the results. */
  pricedIds: string[];
  settings: Settings;
  onDraftChange: (next: DraftLine) => void;
  onSettingsChange: (next: Settings) => void;
}

export function AssumptionLedger({ drafts, pricedIds, settings, onDraftChange, onSettingsChange }: Props) {
  const priced = pricedIds.map((id) => drafts.find((d) => d.id === id)).filter((d) => d !== undefined);
  const hitRateSource: Source = settings.cacheHitRate === DEFAULT_ASSUMPTIONS.cacheHitRate ? "default" : "you entered";

  return (
    <section aria-labelledby="ledger-title" className="rounded-sm bg-paper-deep p-4">
      <h3 id="ledger-title" className="font-serif text-xl">
        Assumption ledger
      </h3>
      <p className="text-sm text-ink-soft">Every number the result rests on. Change one and the bill above updates.</p>

      <ul className="mt-3">
        <Row
          id="ledger-cache-hit-rate"
          label="Cache hit rate, all lines"
          value={settings.cacheHitRate}
          source={hitRateSource}
          percent
          why="How often a repeated prompt prefix is still in the provider's cache. Our estimate."
          onChange={(cacheHitRate) => onSettingsChange({ cacheHitRate })}
        />
        <li className="grid grid-cols-[1fr_auto] items-center gap-x-3 border-t border-rule py-2 text-sm">
          <span>
            Meterline discount <Badge source="default" />
            <span className="block text-xs text-ink-soft">Fixed by Meterline&apos;s offer, so it can&apos;t be edited here.</span>
          </span>
          <span className="figures pr-5">{DEFAULT_ASSUMPTIONS.meterlineDiscount * 100}%</span>
        </li>
      </ul>

      {priced.map((d, i) => {
        const inferred = new Set(d.inferred);
        const source = (f: LineField): Source => (inferred.has(f) ? "inferred" : "you entered");
        // Editing a field turns it from "inferred" into "you entered", as in the form.
        const set = (f: LineField | "easyShare", value: number) =>
          onDraftChange({ ...d, [f]: value, inferred: d.inferred.filter((x) => x !== f) });
        const row = (f: "requestsPerMonth" | "avgInputTokens" | "avgOutputTokens" | "cachedPrefixShare" | "batchableShare", label: string, percent = false) => (
          <Row id={`ledger-${d.id}-${f}`} label={label} value={d[f] ?? 0} source={source(f)} percent={percent} onChange={(v) => set(f, v)} />
        );
        return (
          <div key={d.id} className="mt-4">
            <h4 className="text-sm font-semibold">
              Line {i + 1}: {getModel(d.modelId!).name}
            </h4>
            <ul>
              {row("requestsPerMonth", "Requests per month")}
              {row("avgInputTokens", "Average input tokens")}
              {row("avgOutputTokens", "Average output tokens")}
              {row("cachedPrefixShare", "Input that is a repeated prefix", true)}
              {row("batchableShare", "Requests that can wait 24 hours", true)}
              <Row
                id={`ledger-${d.id}-easyShare`}
                label="Easy requests sent to a small model"
                value={d.easyShare ?? DEFAULT_EASY_SHARE[d.taskType]}
                source={d.easyShare == null ? "default" : "you entered"}
                percent
                why="No public source gives this split. We guess lower for tasks that need multi-step reasoning."
                onChange={(v) => set("easyShare", v)}
              />
            </ul>
          </div>
        );
      })}
    </section>
  );
}
