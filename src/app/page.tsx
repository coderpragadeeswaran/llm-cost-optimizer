import { PRICES_CHECKED_ON } from "@/data/pricing";
import { WorkloadPlanner } from "@/components/workload-planner";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-16">
      <header className="mb-10 space-y-4">
        <h1 className="font-serif text-4xl leading-tight sm:text-5xl">Your LLM bill, re-priced line by line.</h1>
        <p className="max-w-2xl text-lg text-ink-soft">
          Describe how you use AI models today. We check every line against official prices and show where caching,
          batching and smarter routing cut your bill.
        </p>
      </header>
      <WorkloadPlanner />
      <footer className="mt-16 border-t border-rule pt-4 text-sm text-ink-soft">
        Prices checked on <span className="figures">{PRICES_CHECKED_ON}</span> from each provider&apos;s official
        pricing page.
      </footer>
    </main>
  );
}
