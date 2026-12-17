import { getModel } from "@/data/pricing";
import { tierOf } from "@/data/tiers";
import type { LineResult, WorkloadLine } from "@/engine/types";
import { LEVER_LABELS, lineReason, tradeOff } from "@/lib/results/explain";
import { usd } from "@/lib/results/money";
import { TASK_TYPE_OPTIONS } from "@/lib/workload/options";
import { ConfidenceChip } from "./confidence-chip";

const taskLabel = (id: WorkloadLine["taskType"]) => TASK_TYPE_OPTIONS.find((o) => o.id === id)?.label ?? id;

function InvoiceLine({ result, line, index }: { result: LineResult; line: WorkloadLine; index: number }) {
  const current = getModel(result.currentModelId);
  const recommended = getModel(result.recommendedModelId);
  const routed = result.routedModelId ? getModel(result.routedModelId) : null;
  const adjustments = result.levers.filter((l) => l.savings > 0.005);

  return (
    <li className="border-b border-rule py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="font-serif text-lg">
          Line {index + 1}: {current.name}, {taskLabel(line.taskType).toLowerCase()}
        </h4>
        <p className="figures text-lg">
          <span className="struck text-ink-soft">{usd(result.currentMonthly)}</span>{" "}
          <span className="font-semibold text-pen">{usd(result.optimisedMonthly)}</span>
          <span className="text-sm text-ink-soft"> /mo</span>
        </p>
      </div>
      <p className="mt-1 text-sm text-ink-soft">{lineReason(result)}</p>

      {adjustments.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm" aria-label={`Adjustments to line ${index + 1}`}>
          {adjustments.map((a) => (
            <li key={a.lever} className="flex justify-between gap-4 border-l-2 border-pen pl-3">
              <span>
                <span className="font-semibold">{LEVER_LABELS[a.lever]}.</span> {a.note}
              </span>
              <span className="figures shrink-0 text-saving">−{usd(a.savings)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span>
          Recommended: <strong>{recommended.name}</strong>
          {routed && <> with easy requests on {routed.name}</>}
        </span>
        <ConfidenceChip tier={tierOf(recommended.id)} />
      </div>
      <p className="mt-1 text-sm text-ink-soft">Trade-off: {tradeOff(tierOf(current.id), tierOf(recommended.id))}</p>

      {result.warnings.map((w) => (
        <p key={w} className="mt-2 text-sm text-pen">
          {w}
        </p>
      ))}

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer underline underline-offset-2">Top 3 options for this line</summary>
        <TopOptions result={result} currentTier={tierOf(current.id)} />
      </details>
    </li>
  );
}

function TopOptions({ result, currentTier }: { result: LineResult; currentTier: ReturnType<typeof tierOf> }) {
  if (result.topOptions.length === 0) return <p className="mt-2">No model meets this line&apos;s quality need.</p>;
  return (
    <table className="mt-2 w-full text-left">
      <thead className="text-ink-soft">
        <tr>
          <th className="py-1 font-normal">Model</th>
          <th className="py-1 font-normal">List price /mo</th>
          <th className="hidden py-1 font-normal sm:table-cell">Trade-off</th>
        </tr>
      </thead>
      <tbody>
        {result.topOptions.map((o) => (
          <tr key={o.modelId} className="border-t border-rule align-top">
            <td className="py-1.5 pr-2">
              {getModel(o.modelId).name} <ConfidenceChip tier={o.tier} />
            </td>
            <td className="figures py-1.5 pr-2">{usd(o.monthlyCost)}</td>
            <td className="hidden py-1.5 text-ink-soft sm:table-cell">{tradeOff(currentTier, o.tier)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Invoice({ results, lines }: { results: LineResult[]; lines: WorkloadLine[] }) {
  return (
    <section aria-labelledby="invoice-title">
      <h3 id="invoice-title" className="font-serif text-xl">
        Your bill, corrected
      </h3>
      <ol className="mt-2">
        {results.map((r, i) => (
          <InvoiceLine key={r.lineId} result={r} line={lines[i]!} index={i} />
        ))}
      </ol>
    </section>
  );
}
