import { ImageResponse } from "next/og";
import { optimizeWorkload } from "@/engine/optimize";
import { DEFAULT_ASSUMPTIONS } from "@/engine/assumptions";
import { usd } from "@/lib/results/money";
import { loadReport } from "./load";

export const RECEIPT_SIZE = { width: 1200, height: 630 };
export const RECEIPT_ALT = "A receipt showing an LLM bill before and after re-pricing";

const PAPER = "#f7f3ea";
const INK = "#1b1a17";
const PEN = "#b3261e";

interface Totals {
  currentMonthly: number;
  optimisedMonthly: number;
}

/** The share image for a saved report. */
export async function receiptImage(id: string): Promise<ImageResponse> {
  const report = await loadReport(id);
  const totals = report
    ? optimizeWorkload(report.lines, { ...DEFAULT_ASSUMPTIONS, cacheHitRate: report.cacheHitRate })
    : null;
  return receiptFor(totals);
}

/** A torn receipt with the bill before and after, or a plain invite when there is no report. */
export function receiptFor(totals: Totals | null): ImageResponse {

  // The torn bottom edge: a zigzag in the receipt's paper colour.
  const torn = Array.from({ length: 36 }, (_, i) => `${i * 25},0 ${i * 25 + 12.5},16`).join(" ");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#2b2925" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 900 }}>
          <div style={{ display: "flex", flexDirection: "column", background: PAPER, color: INK, padding: "48px 56px 28px", fontFamily: "monospace" }}>
            <div style={{ fontSize: 30, letterSpacing: 4 }}>LLM BILL, RE-PRICED</div>
            <div style={{ borderTop: `3px dashed ${INK}`, margin: "24px 0" }} />
            <div style={{ fontSize: 34 }}>Overpaying on LLMs:</div>
            {totals ? (
              <div style={{ display: "flex", alignItems: "baseline", fontSize: 56, marginTop: 16, whiteSpace: "nowrap" }}>
                <span style={{ textDecoration: "line-through", textDecorationColor: PEN }}>{usd(totals.currentMonthly)}/mo</span>
                <span style={{ margin: "0 24px" }}>→</span>
                <span style={{ color: PEN }}>{usd(totals.optimisedMonthly)}/mo</span>
              </div>
            ) : (
              <div style={{ fontSize: 48, marginTop: 16 }}>See what your bill could be.</div>
            )}
            <div style={{ borderTop: `3px dashed ${INK}`, margin: "28px 0 20px" }} />
            <div style={{ fontSize: 28 }}>Saved with LLM Cost Optimizer</div>
          </div>
          <svg width="900" height="16" viewBox="0 0 900 16">
            <polygon points={`0,0 ${torn} 900,0`} fill={PAPER} />
          </svg>
        </div>
      </div>
    ),
    RECEIPT_SIZE,
  );
}
