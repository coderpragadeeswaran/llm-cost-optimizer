import type { WorkloadResult } from "@/engine/types";
import { usd } from "@/lib/results/money";
import { ownSavings, totalSavings, verdictOf } from "@/lib/results/verdict";

/** ctaHref points at the lead form here, and back to the app on a shared report. */
export function VerdictPanel({ result, ctaHref = "#lead-form" }: { result: WorkloadResult; ctaHref?: string }) {
  const verdict = verdictOf(result);
  const own = ownSavings(result);

  if (verdict === "already-efficient") {
    return (
      <section aria-labelledby="verdict-title" className="border-2 border-saving p-5">
        <h3 id="verdict-title" className="font-serif text-2xl text-saving">
          You&apos;re already efficient.
        </h3>
        <p className="mt-2">
          Changing models, routing, caching and batching would save you about <span className="figures">{usd(own)}</span> a
          month. That is not worth the engineering time, so we won&apos;t pretend otherwise.
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          Prices for models like yours drop a few times a year. We can tell you when one does.
        </p>
        <a href={ctaHref} className="mt-3 inline-block rounded-sm bg-ink px-4 py-2 font-semibold text-paper">
          Tell me when prices drop for my stack
        </a>
      </section>
    );
  }

  if (verdict === "worth-a-call") {
    return (
      <section aria-labelledby="verdict-title" className="border-2 border-pen p-5">
        <h3 id="verdict-title" className="font-serif text-2xl">
          You could keep <span className="figures text-pen">{usd(totalSavings(result))}</span> a month.
        </h3>
        <p className="mt-2">
          At this size, Meterline can set most of these changes up for you: committed capacity at 20% off list, and a
          gateway that sends each request to the cheapest model that can handle it.
        </p>
        <a href={ctaHref} className="mt-3 inline-block rounded-sm bg-pen px-4 py-2 font-semibold text-paper">
          Talk to Meterline about this bill
        </a>
      </section>
    );
  }

  return (
    <section aria-labelledby="verdict-title" className="border-t-2 border-ink pt-4">
      <h3 id="verdict-title" className="font-serif text-2xl">
        Worth doing: <span className="figures text-saving">{usd(own)}</span> a month you can save yourself.
      </h3>
      <p className="mt-2 text-sm text-ink-soft">
        Meterline&apos;s 20% committed-capacity discount would add{" "}
        <span className="figures">{usd(result.savingsByLever.meterline)}</span> on top.
      </p>
    </section>
  );
}
