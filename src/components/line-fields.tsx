"use client";

import { MODELS } from "@/data/pricing";
import { QUALITY_OPTIONS, TASK_TYPE_OPTIONS } from "@/lib/workload/options";
import { listCostOf, type DraftLine } from "@/lib/workload/draft";
import type { LineField } from "@/lib/workload/schema";
import { InferredBadge } from "./inferred-badge";

type NumberField = "requestsPerMonth" | "avgInputTokens" | "avgOutputTokens";
type ShareField = "cachedPrefixShare" | "batchableShare";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

interface Props {
  line: DraftLine;
  index: number;
  canRemove: boolean;
  onChange: (next: DraftLine) => void;
  onRemove: () => void;
}

const inputClass =
  "mt-1 w-full rounded-sm border border-rule bg-white/70 px-2 py-2 text-base text-ink focus:border-ink";

export function LineFields({ line, index, canRemove, onChange, onRemove }: Props) {
  const fieldId = (f: LineField) => `${line.id}-${f}`;
  const inferred = new Set(line.inferred);

  // Editing a field turns it from "inferred" into "you entered".
  function set<K extends LineField>(field: K, value: DraftLine[K]) {
    onChange({ ...line, [field]: value, inferred: line.inferred.filter((f) => f !== field) });
  }

  const label = (field: LineField, text: string) => (
    <label htmlFor={fieldId(field)} className="text-sm text-ink-soft">
      {text}
      {inferred.has(field) && <InferredBadge />}
    </label>
  );

  const numberInput = (field: NumberField, text: string) => (
    <div>
      {label(field, text)}
      <input
        id={fieldId(field)}
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        className={`${inputClass} figures`}
        value={line[field] ?? ""}
        onChange={(e) => set(field, e.target.value === "" ? null : Number(e.target.value))}
      />
    </div>
  );

  // Shares are stored 0..1 but typed as percentages.
  const shareInput = (field: ShareField, text: string) => (
    <div>
      {label(field, text)}
      <input
        id={fieldId(field)}
        type="number"
        inputMode="decimal"
        min={0}
        max={100}
        className={`${inputClass} figures`}
        value={line[field] === null ? "" : Math.round(line[field] * 1000) / 10}
        onChange={(e) => set(field, e.target.value === "" ? null : Number(e.target.value) / 100)}
      />
    </div>
  );

  const cost = listCostOf(line);

  return (
    <fieldset className="border-t border-rule pt-5">
      <legend className="flex w-full items-baseline justify-between font-serif text-lg">
        <span>Line {index + 1}</span>
        {canRemove && (
          <button type="button" onClick={onRemove} className="text-sm text-pen underline underline-offset-2">
            Remove line {index + 1}
          </button>
        )}
      </legend>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          {label("modelId", "Provider and model")}
          <select
            id={fieldId("modelId")}
            className={inputClass}
            value={line.modelId ?? ""}
            onChange={(e) => set("modelId", e.target.value || null)}
          >
            <option value="">Choose a model…</option>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        {numberInput("requestsPerMonth", "Requests per month")}
        <div className="grid grid-cols-2 gap-3">
          {numberInput("avgInputTokens", "Avg input tokens")}
          {numberInput("avgOutputTokens", "Avg output tokens")}
        </div>
        <div>
          {label("taskType", "Task type")}
          <select
            id={fieldId("taskType")}
            className={inputClass}
            value={line.taskType}
            onChange={(e) => set("taskType", e.target.value as DraftLine["taskType"])}
          >
            {TASK_TYPE_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          {label("quality", "Quality need")}
          <select
            id={fieldId("quality")}
            className={inputClass}
            value={line.quality}
            onChange={(e) => set("quality", e.target.value as DraftLine["quality"])}
          >
            {QUALITY_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        {shareInput("cachedPrefixShare", "Input that is a repeated prefix (%)")}
        {shareInput("batchableShare", "Requests that can wait 24h (%)")}
      </div>

      <p className="mt-3 text-sm text-ink-soft" aria-live="polite">
        {cost === null ? (
          "Pick a model and fill in every number, 0 or more and shares up to 100%, to see this line at list price."
        ) : (
          <>
            At list price: <span className="figures text-ink">{usd.format(cost)}</span> a month
          </>
        )}
      </p>
    </fieldset>
  );
}
