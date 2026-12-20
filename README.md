# LLM Cost Optimizer

A free web app that re-prices your LLM API bill line by line against official prices and shows exactly where model choice, routing, caching and batching would cut it. It is for engineers and founders who pay for LLM APIs and want a straight answer on whether they overspend. It also works as a lead tool for Meterline, a made-up company that sells LLM capacity at a discount. I'm building it for the Credex Round 1 take-home.

Status: day 5 of 6. The app is built and live. The customer conversations and the demo video come last.

Live URL: https://llm-cost-optimizer-zeta.vercel.app
Demo video: not recorded yet.

## Screenshots

![Landing page](docs/screenshots/landing.png)
![Results as a corrected invoice](docs/screenshots/results-invoice.png)
![Savings waterfall](docs/screenshots/waterfall.png)
![Assumption ledger](docs/screenshots/assumption-ledger.png)
![Landing page on a phone](docs/screenshots/mobile-landing.png)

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

## Decisions

1. The cost engine has no AI in it. An LLM could write nicer explanations, but the numbers have to be the same every time and checkable by hand, so the only AI call is turning a sentence into form fields.
2. The levers run one after another instead of being added up. It makes the code a little harder to follow, but it is the only way the savings add up to the real total without counting anything twice.
3. The results are worked out in the browser. That makes the assumption ledger update instantly with no server call. The cost is that the engine runs again on the server when a report is saved, so stored totals can't be faked.
4. Honest mode ignores the Meterline discount. It means fewer people see the Meterline offer, but a tool that always finds savings would not be trusted.
5. Quality tiers come from one general benchmark plus a simple rule per task type. A score per task would be more accurate, but no public source scores all 20 models task by task, and one source I can link is easier to defend than a mix.

## Lighthouse

On the live site, with PageSpeed Insights on mobile on 20 Dec: Performance 100, Accessibility 100, Best Practices 100 and SEO 100. First and largest contentful paint were both 0.9 seconds, total blocking time 90 ms and layout shift 0. The brief asks for at least 85, 90 and 90. The results page, which Lighthouse can't reach without clicking, was also checked with axe after filling in a workload, with no problems found.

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
