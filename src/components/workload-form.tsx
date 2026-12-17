"use client";

import { emptyLine, type DraftLine } from "@/lib/workload/draft";
import { LineFields } from "./line-fields";

interface Props {
  lines: DraftLine[];
  onChange: (next: DraftLine[]) => void;
}

export function WorkloadForm({ lines, onChange }: Props) {
  const update = (i: number, next: DraftLine) => onChange(lines.map((l, j) => (j === i ? next : l)));
  const remove = (i: number) => onChange(lines.filter((_, j) => j !== i));
  const add = () => onChange([...lines, emptyLine(crypto.randomUUID())]);

  return (
    <form id="workload-form" aria-labelledby="workload-form-title" className="space-y-6" onSubmit={(e) => e.preventDefault()}>
      <h2 id="workload-form-title" tabIndex={-1} className="font-serif text-2xl">
        Your workload, line by line
      </h2>
      <p className="text-sm text-ink-soft">One line per model and task. Saved in this browser as you type.</p>
      {lines.map((line, i) => (
        <LineFields
          key={line.id}
          line={line}
          index={i}
          canRemove={lines.length > 1}
          onChange={(next) => update(i, next)}
          onRemove={() => remove(i)}
        />
      ))}
      <button type="button" onClick={add} className="rounded-sm border border-ink px-4 py-2 font-semibold">
        Add another line
      </button>
    </form>
  );
}
