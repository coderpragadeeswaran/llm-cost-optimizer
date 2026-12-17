"use client";

import { useState } from "react";
import { usd } from "@/lib/results/money";
import { twelveMonthSpend } from "@/lib/results/projection";

export function GrowthSlider({ current, optimised }: { current: number; optimised: number }) {
  const [growth, setGrowth] = useState(3);
  const now = twelveMonthSpend(current, growth);
  const after = twelveMonthSpend(optimised, growth);

  return (
    <section aria-labelledby="growth-title">
      <h3 id="growth-title" className="font-serif text-xl">
        What if traffic grows?
      </h3>
      <label htmlFor="growth" className="mt-2 block text-sm text-ink-soft">
        Traffic a year from now: <span className="figures text-ink">{growth}x</span> today
      </label>
      <input
        id="growth"
        type="range"
        min={1}
        max={10}
        step={0.5}
        value={growth}
        onChange={(e) => setGrowth(Number(e.target.value))}
        className="mt-2 w-full accent-pen"
      />
      <p className="mt-3">
        Over the next 12 months you would spend <span className="figures">{usd(now)}</span> as you are, or{" "}
        <span className="figures text-pen">{usd(after)}</span> with the changes. That is{" "}
        <span className="figures font-semibold text-saving">{usd(now - after)}</span> kept.
      </p>
      <p className="mt-1 text-xs text-ink-soft">Assumes traffic grows steadily month by month and prices stay where they are today.</p>
    </section>
  );
}
