"use client";

import { useEffect, useRef, useState } from "react";
import { usd } from "@/lib/results/money";

const DURATION_MS = 700;

/**
 * Counts up to the value the first time it appears, then just shows the
 * current value, so edits in the ledger don't replay the animation.
 */
export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState<number | null>(null);
  const played = useRef(false);

  useEffect(() => {
    if (played.current) return;
    played.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, (now - start) / DURATION_MS);
      setShown(t < 1 ? value * (1 - (1 - t) ** 3) : null);
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span className="figures">{usd(shown ?? value)}</span>;
}
