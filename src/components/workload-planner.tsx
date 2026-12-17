"use client";

import { useStoredLines } from "@/lib/use-stored-lines";
import { fromIntake, isBlank } from "@/lib/workload/draft";
import { IntakeBox } from "./intake-box";
import { WorkloadForm } from "./workload-form";

export function WorkloadPlanner() {
  const [lines, setLines] = useStoredLines();

  function focusForm() {
    document.getElementById("workload-form-title")?.focus();
  }

  return (
    <div className="space-y-12">
      <IntakeBox
        onLines={(extracted) => {
          // Don't throw away lines the user already filled in: add to them.
          const kept = lines.filter((l) => !isBlank(l));
          setLines([...kept, ...extracted.map(fromIntake)]);
          focusForm();
        }}
        onFallback={focusForm}
      />
      <WorkloadForm lines={lines} onChange={setLines} />
    </div>
  );
}
