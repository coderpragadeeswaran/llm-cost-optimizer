# Architecture

## The big picture

```mermaid
flowchart LR
  V[Visitor's browser] -->|plain-English text| I[/api/intake/]
  I -->|books the worst case against the daily cap| S[(Supabase: llm_spend)]
  I -->|one call, 8 s timeout| H[Claude Haiku 5.5]
  H -->|JSON lines| I
  I -->|lines checked with Zod| V
  V -->|form lines| E[Cost engine in the browser]
  E --> R[Results page: invoice, waterfall, ledger, slider]
  R -->|save| RP[/api/reports/]
  RP -->|engine runs again on the server| DB[(Supabase: reports)]
  R -->|email and optional details| L[/api/leads/]
  L --> LD[(Supabase: leads)]
  L -->|report link| M[Resend]
  P[Public page /r/id] -->|read, cached| DB
  P --> OG[Receipt share image]
```

## From a sentence to a shared report

1. The visitor types one sentence about how they use LLMs, or skips it and fills in the form.
2. The sentence goes to /api/intake. The server checks the length, the visitor's rate limit and the daily spend cap, then asks Claude Haiku 5.5 to turn it into workload lines. The answer is checked again with Zod and thrown away whole if anything is off. Fields the model guessed come back marked as inferred.
3. The lines land in the form, where the visitor can fix anything. The form is saved in the browser so a reload loses nothing.
4. The cost engine runs in the browser. It is plain TypeScript with no AI in it: it prices each line at list price, then applies five levers in a fixed order, each on what the last one left. Because it runs on the page, editing the assumption ledger or the form updates the results straight away.
5. To keep the report, the visitor saves it. /api/reports checks the lines again and runs the engine again on the server, so stored totals can't be faked from the browser. It stores only the workload and the totals under a random 16 character id.
6. /api/leads stores the email, company, role and spend band in a separate leads table and sends the report link through Resend.
7. The public page /r/ plus the id reads only the reports table, so a shared link can never show an email or a company name. Its share image is a receipt with the bill before and after.

## Why this stack

The frontend is Next.js with the App Router, React and TypeScript.

- One project holds both the pages and the server routes. The Anthropic, Supabase and Resend keys stay in route handlers and never reach the browser, without running a second backend.
- The landing page is prerendered as static HTML, which keeps it fast on a phone. The results are a client component because they recompute on every keystroke in the ledger.
- The shared report page streams its data inside a Suspense boundary, and the saved report is cached because it never changes after it is written.
- The share image uses ImageResponse from next/og, so there is no separate image service.
- It deploys to Vercel with no setup, and the brief asks for Vercel.

I looked at two other options. A Vite single-page app with a separate API would mean two deploys and a server just to hide the keys. Astro is very fast for static pages, but almost all of this app's value is in the interactive results, where React is the simpler fit.

Tailwind is used with a small set of colour and font tokens for the "honest accountant" look, so every component pulls from the same palette. Zod checks every boundary: the AI answer, the form, saved data and API bodies. Supabase gives Postgres with row level security, and Resend handles the one email.

## How LLM cost and latency stay bounded

- There is exactly one AI call per intake, to Claude Haiku 5.5, which is among the cheapest models in the price list. Everything else is deterministic code.
- Input is capped at 1,000 characters and output at 2,000 tokens, so the worst case is about $0.0014 a call.
- Before each call the server books that worst case against a daily cap, $2 by default and never above the $5 a day the brief allows. After the call it swaps in the real cost. With Supabase set up, the counter is shared by every server and the booking happens in one SQL statement, so two servers can't both slip in under the cap.
- Each visitor gets 5 tries a minute and 30 a day.
- The call has an 8 second timeout and no retries. On a timeout, a bad answer or a full cap, the page opens the manual form with a clear message. The app works fully with AI switched off.

## What changes at 10,000 reports a day

- The intake would want more than the cap allows: 10,000 calls at the worst case is about $14 a day. Either the cap goes up with a budget decision, or identical sentences get cached, or more visitors use the form. The cap holds either way.
- The rate limits live in each server's memory today. With many servers they should move to Supabase or a Redis store so they count across all of them.
- Resend's free plan allows 100 emails a day and 3,000 a month, so a paid plan is needed long before 10,000 a day.
- A report row is a few kilobytes, so 10,000 a day fills Supabase's 500 MB free database in a few weeks. That means the Pro plan, and maybe archiving reports nobody has opened in months.
- Share images and report pages are cached already because a report never changes. At that volume a CDN cache in front of them matters more than the database.
- The engine itself is cheap: it runs in the browser and once more on save, in well under a millisecond per line.
