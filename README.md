# LLM Cost Optimizer

A free web app that shows engineers and founders how much they overspend on LLM APIs and how to cut it, line by line. I'm building it for the Credex Round 1 take-home. It also works as a lead tool for Meterline, a made-up company that sells LLM capacity at a discount.

Status: day 2 of 6. The prices, the cost engine, the workload form, the plain-English box and the results page are done and tested. Saving and sharing reports and the deploy come next. There is no live link yet.

## Quick start

You need Node 22 and npm.

```bash
git clone https://github.com/coderpragadeeswaran/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
npm run dev        # http://localhost:3000
npm test
npm run lint
npm run typecheck
```

### Environment variables

Copy .env.example to .env.local, which git ignores, and fill it in. All of them are optional. Without them the plain-English box is switched off, saving reports is switched off, and the form and results still work.

| Variable | What it does |
|---|---|
| `ANTHROPIC_API_KEY` | Key for the intake model, Claude Haiku 5.5. Leave it empty to run with AI off. |
| `INTAKE_DAILY_CAP_USD` | Daily spend limit for the intake model in US dollars. Default 2, never above 5. |
| `SUPABASE_URL` | Supabase project address, for reports, leads and the daily spend counter. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase key. It must never be exposed to the browser. |
| `RESEND_API_KEY` | Resend key for the email with the report link. |
| `EMAIL_FROM` | The sender for that email, from a domain verified in Resend. |
| `SITE_URL` | The public address of the site, used in emails and share images. |

To set up the database, run supabase/migrations/0001_reports_leads_spend.sql in the Supabase SQL editor.

## How the cost engine works

The engine in src/engine/optimize.ts is plain TypeScript with no AI in it. For each line it prices the current model at list price, then runs five levers in a fixed order. Each lever works on what the one before it left, so the savings add up exactly to the difference and nothing is counted twice.

1. Model change: move to the cheapest model whose quality tier is good enough for the line. It goes first because it decides which model the other levers work on.
2. Routing: send the easy share of requests to the cheapest small model.
3. Caching: use each model's own cache prices on the part of the prompt that repeats.
4. Batch: take the provider's batch discount on requests that can wait a day. It comes after caching because providers give the batch discount on top of cache prices.
5. Meterline: 20% off whatever is left.

Prices are in src/data/pricing.ts with sources in [PRICING_SOURCES.md](PRICING_SOURCES.md). Tiers are in src/data/tiers.ts with sources in [MODEL_TIERS.md](MODEL_TIERS.md). All money in the app is shown in US dollars because every provider bills in dollars.

### Assumptions

All of these can be changed in the assumption ledger on the results page.
- 90% of repeated prompt prefixes hit the cache.
- The share of easy requests is 50% for classification, 30% for chat, summaries and document Q&A, 15% for code and 10% for agents. No public source gives these numbers, so they are my estimates, lower where the task needs more reasoning.
- Today's spend is assumed to use no caching or batching yet.
- DeepSeek is priced at its peak rate.
- The engine never suggests a more expensive model. If a model is below the tier its line needs, it stays and a warning is shown.

## The results page

- The bill is shown as an invoice being corrected, with the old price struck through in red and each lever written in as its own line.
- A waterfall chart shows each lever as a step down. Clicking a step shows the sum behind it, and the same numbers are listed as text.
- Each line shows the top 3 models that are good enough, their price, their tier with a link to the source, and what you might give up.
- The growth slider shows 12 months of spend as traffic grows, with and without the changes.
- If you can save less than 50 dollars a month on your own, the page says you're already efficient instead of selling anything. Meterline is offered up front only when the savings pass 1,000 dollars a month. These two numbers come from the brief.

## Project layout

```
src/
  data/            prices and quality tiers
  engine/          the five levers and their tests
  lib/workload/    form options and checks
  lib/intake/      the plain-English intake: prompt, AI call, output checks
  lib/guards/      rate limit and daily spend cap
  lib/results/     verdicts, the waterfall steps and the growth projection
  lib/reports/     saving reports and leads, and the share image
  lib/db/          Supabase client and the shared spend counter
  lib/email/       the report email
  app/api/intake/  the only route that calls an AI model
  app/api/reports/ saves a report and returns its public link
  app/api/leads/   saves an email and sends the report link
  app/r/[id]/      the public report page and its share images
  components/      the intake box, the form and the results page
```

## Saving and sharing

After the results, a visitor can save the report. Their email, company and role go into a separate leads table. The public report page at /r/ followed by a random id only shows models, volumes and savings, so no contact details can leak through a shared link. Totals are always worked out again on the server from the saved workload, so nobody can store made-up savings. A shared link shows a receipt-style preview image on X and LinkedIn.

How the intake prompt is written and why is in [PROMPTS.md](PROMPTS.md).
