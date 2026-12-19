import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Invoice } from "@/components/results/invoice";
import { Summary } from "@/components/results/summary";
import { VerdictPanel } from "@/components/results/verdict-panel";
import { Waterfall } from "@/components/results/waterfall";
import { DEFAULT_ASSUMPTIONS } from "@/engine/assumptions";
import { optimizeWorkload } from "@/engine/optimize";
import { loadReport } from "@/lib/reports/load";
import { usd } from "@/lib/results/money";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) return { title: "Report not found" };
  const totals = optimizeWorkload(report.lines, { ...DEFAULT_ASSUMPTIONS, cacheHitRate: report.cacheHitRate });
  const title = `LLM bill re-priced: ${usd(totals.currentMonthly)} to ${usd(totals.optimisedMonthly)} a month`;
  const description = "Every line checked against official prices, with the savings worked out lever by lever.";
  return {
    title,
    description,
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

async function Report({ params }: Params) {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) notFound();
  const workload = optimizeWorkload(report.lines, { ...DEFAULT_ASSUMPTIONS, cacheHitRate: report.cacheHitRate });

  // Only models, volumes and savings are stored with a report; contact details live elsewhere.
  return (
    <div className="space-y-10">
      <p className="text-sm text-ink-soft">
        Saved on <span className="figures">{report.createdAt.slice(0, 10)}</span> with a{" "}
        <span className="figures">{Math.round(report.cacheHitRate * 100)}%</span> cache hit rate. Prices may have
        changed since.
      </p>
      <Summary result={workload} />
      <VerdictPanel result={workload} ctaHref="/" />
      <Invoice results={workload.lines} lines={report.lines} />
      <Waterfall result={workload} />
    </div>
  );
}

export default function SharedReport({ params }: Params) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-16">
      <header className="mb-8 space-y-2">
        <h1 className="font-serif text-4xl">A re-priced LLM bill</h1>
        <Link href="/" className="text-sm underline underline-offset-2">
          Re-price your own bill
        </Link>
      </header>
      <Suspense fallback={<p className="text-ink-soft">Loading the report…</p>}>
        <Report params={params} />
      </Suspense>
    </main>
  );
}
