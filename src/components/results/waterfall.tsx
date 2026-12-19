"use client";

import { useState } from "react";
import type { WorkloadResult } from "@/engine/types";
import { LEVER_LABELS } from "@/lib/results/explain";
import { usd } from "@/lib/results/money";
import { waterfallSteps, type Step } from "@/lib/results/waterfall";

const WIDTH = 640;
const HEIGHT = 260;
const TOP = 20;
const BOTTOM = 44; // room for labels, sized to stay readable on a phone
const COLUMNS = 7; // current, five levers, final

const SHORT_LABELS: Record<Step["lever"], string> = {
  downgrade: "Model",
  routing: "Routing",
  caching: "Caching",
  batch: "Batch",
  meterline: "Meterline",
};

const ORDER_NOTE: Record<Step["lever"], string> = {
  downgrade: "worked out on the full bill",
  routing: "worked out on the bill after the model change",
  caching: "worked out on what the model change and routing left",
  batch: "worked out on what caching left",
  meterline: "20% off everything that is left",
};

function explain(step: Step): string {
  return `${LEVER_LABELS[step.lever]}: ${usd(step.before)} before, ${usd(step.after)} after, so ${usd(step.before - step.after)} saved, ${ORDER_NOTE[step.lever]}.`;
}

export function Waterfall({ result }: { result: WorkloadResult }) {
  const steps = waterfallSteps(result);
  const [picked, setPicked] = useState<Step["lever"] | null>(null);
  const max = result.currentMonthly || 1;
  const y = (v: number) => TOP + (1 - v / max) * (HEIGHT - TOP - BOTTOM);
  const col = WIDTH / COLUMNS;
  const barW = col * 0.6;
  const x = (i: number) => i * col + (col - barW) / 2;
  const pickedStep = steps.find((s) => s.lever === picked);

  const label = (i: number, text: string) => (
    <text x={x(i) + barW / 2} y={HEIGHT - 16} textAnchor="middle" fontSize={17} className="fill-ink-soft">
      {text}
    </text>
  );

  return (
    <figure aria-labelledby="waterfall-title">
      <h3 id="waterfall-title" className="font-serif text-xl">
        Where the savings come from
      </h3>
      <p className="text-sm text-ink-soft">Each step is worked out on what the step before it left. Click a step to see the sum.</p>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="mt-3 w-full" role="group" aria-label="Savings waterfall">
        <line x1={0} x2={WIDTH} y1={y(0)} y2={y(0)} className="stroke-rule" />
        <rect x={x(0)} y={y(result.currentMonthly)} width={barW} height={y(0) - y(result.currentMonthly)} className="fill-ink" />
        {label(0, "Now")}
        {steps.map((s, i) => {
          const active = picked === s.lever;
          const h = Math.max(1, y(s.after) - y(s.before));
          return (
            <g
              key={s.lever}
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={explain(s)}
              className="cursor-pointer outline-none"
              onClick={() => setPicked(active ? null : s.lever)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setPicked(active ? null : s.lever);
                }
              }}
            >
              <line x1={x(i) + barW} x2={x(i + 1)} y1={y(s.before)} y2={y(s.before)} className="stroke-ink-soft" strokeDasharray="3 3" />
              <rect x={x(i + 1)} y={y(s.before)} width={barW} height={h} className={active ? "fill-pen" : "fill-saving"} />
              {/* A wider invisible target so thin steps are still easy to click. */}
              <rect x={x(i + 1)} y={TOP} width={barW} height={HEIGHT - TOP - BOTTOM} fill="transparent" />
              {label(i + 1, SHORT_LABELS[s.lever])}
            </g>
          );
        })}
        <rect x={x(6)} y={y(result.optimisedMonthly)} width={barW} height={y(0) - y(result.optimisedMonthly)} className="fill-pen" />
        {label(6, "After")}
      </svg>
      <figcaption className="mt-2 min-h-6 text-sm" aria-live="polite">
        {pickedStep ? explain(pickedStep) : null}
      </figcaption>
      <details className="mt-1 text-sm text-ink-soft">
        <summary className="cursor-pointer underline underline-offset-2">Chart as text</summary>
        <ul className="mt-2 space-y-1">
          <li>Now: {usd(result.currentMonthly)} a month.</li>
          {steps.map((s) => (
            <li key={s.lever}>{explain(s)}</li>
          ))}
          <li>After: {usd(result.optimisedMonthly)} a month.</li>
        </ul>
      </details>
    </figure>
  );
}
