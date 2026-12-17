import type { WorkloadResult } from "@/engine/types";
import { CountUp } from "./count-up";

export function Summary({ result }: { result: WorkloadResult }) {
  const saved = result.currentMonthly - result.optimisedMonthly;
  const cells = [
    { label: "You pay now, per month", value: result.currentMonthly, tone: "text-ink" },
    { label: "After the changes, per month", value: result.optimisedMonthly, tone: "text-pen" },
    { label: "Saved over a year", value: saved * 12, tone: "text-saving" },
  ];
  return (
    <dl className="grid gap-4 border-y-2 border-ink py-5 sm:grid-cols-3">
      {cells.map((c) => (
        <div key={c.label}>
          <dt className="text-sm text-ink-soft">{c.label}</dt>
          <dd className={`mt-1 text-3xl ${c.tone}`}>
            <CountUp value={c.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
