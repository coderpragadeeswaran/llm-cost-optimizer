# LLM Cost Optimizer (working name)

A free web app that shows engineers and founders how much they overspend on LLM APIs and exactly how to cut it, line by line. Built for the Credex Round 1 take-home; it doubles as a lead-generation tool for Meterline, a fictional company that sells discounted committed LLM capacity.

**Status:** Day 2 of 6. The pricing data, cost engine, workload form and plain-English intake are done and tested. The results page and deployment come on Days 3–4. No live URL yet.

## Quick start

Needs Node 22 and npm.

```bash
git clone https://github.com/coderpragadeeswaran/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests (Vitest)
npm run lint
npm run typecheck
```

### Environment variables

Copy `.env.example` to `.env.local` (git-ignored) and fill it in. Both are optional: with no key, the plain-English box is switched off and the form still works.

| Variable | What it does |
|---|---|
| `ANTHROPIC_API_KEY` | Key for the intake model (Claude Haiku 5.5). Leave empty to run with AI off. |
| `INTAKE_DAILY_CAP_USD` | Daily spend cap for the intake model. Default 2, never above 5. |

Deploy steps: added on Day 4 (Vercel, Supabase, Resend).

## How the cost engine works

The engine (`src/engine/optimize.ts`) is pure, deterministic TypeScript with no AI. For each workload line it prices the current model from list prices, then applies five levers in a fixed order. Each lever is priced on what the previous one left, so the savings add up exactly to current minus optimised and nothing is counted twice.

1. **Downgrade:** move to the cheapest model whose quality tier meets the line's need. This runs first because it decides which model the other levers price; caching savings on a model we are replacing would not be real.
2. **Routing:** send the share of easy requests to the cheapest small model. It runs second because it decides how traffic splits between models before any per-model discounts.
3. **Caching:** apply each model's own cache-read and cache-write prices to the repeated prefix.
4. **Batch:** take the provider's batch discount on the share that can wait 24 hours. It runs after caching because providers apply the batch discount on top of cache prices.
5. **Meterline:** a flat 20% off whatever list-price spend is left.

Prices: `src/data/pricing.ts`, sourced in [PRICING_SOURCES.md](PRICING_SOURCES.md). Tiers: `src/data/tiers.ts`, sourced in [MODEL_TIERS.md](MODEL_TIERS.md).

### Assumptions (editable in the app later)
- Cache hit rate 90% on the repeated prefix.
- Easy-request share by task type: classification 50%, chat, summarisation and RAG 30%, code 15%, agentic 10%. These are estimates with no public source, lower where tasks need multi-step reasoning.
- Current spend is assumed to use no caching or batch yet.
- DeepSeek is priced at peak rates (off-peak is half).
- The engine never recommends a more expensive model. If a line's model is below the tier it asks for, it keeps the model and shows a warning.

## Project layout

```
src/
  data/pricing.ts     prices for 20 models from 6 providers
  data/tiers.ts       quality tier per model, and the tier each line needs
  engine/types.ts     typed inputs and outputs
  engine/cost.ts      per-request and cache price helpers
  engine/assumptions.ts  default hit rate, Meterline discount, easy shares
  engine/optimize.ts  the five levers, per line and per workload
  engine/optimize.test.ts
  lib/workload/       form options, Zod schema, draft lines
  lib/intake/         plain-English intake: prompt, LLM call, output checks
  lib/guards/         per-IP rate limit and daily spend cap
  app/api/intake/     the only route that calls an LLM
  components/         the intake box and the workload form
```

Prompts, the output schema and why they're written that way: [PROMPTS.md](PROMPTS.md).
