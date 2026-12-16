# Build log

## Day 1 — 2026-12-16
**Hours worked:** X
**Shipped today:** Read all 8 pages of the brief and the first page of the submission form. Scaffolded Next.js 16 (App Router, TypeScript strict, ESLint) with Vitest and a GitHub Actions CI that runs lint, typecheck and tests on every push to main. Collected list, cache and batch prices for 20 models from 6 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Together AI) from their official pricing pages into `src/data/pricing.ts`, with PRICING_SOURCES.md. Assigned quality tiers from the Artificial Analysis Intelligence Index in MODEL_TIERS.md. Built the cost engine as pure functions with five levers in a fixed order (downgrade, routing, caching, batch, Meterline 20%), plus 11 tests, including one that proves the lever savings add up exactly to the total and one that checks all five levers against a hand calculation.
**Learned:** Levers have to be chained, not added: caching priced on a model you are about to replace overstates savings about 8x in one test case ($53.12 versus a real $6.64). Providers stack batch on top of cache prices. Next.js 16 generates its route types (`LayoutProps`) only on dev, build or `next typegen`, so a plain `tsc` fails without it.
**Stuck on:** Groq no longer publishes per-token prices for its Llama models ("contact sales"), and Together's serverless list has no Llama model, so I used Together's Meta Muse and Qwen models as the hosted open-weight option. A cached copy of Mistral's pricing page showed old models and prices; I used the live page instead. The submission form's pages 2–5 need a Google sign-in, so I have only read page 1.
**Tomorrow:** Workload form that survives a reload, plain-English intake with Zod validation and a manual fallback, rate limit and daily spend cap, intake tests and PROMPTS.md.

Assumptions made today (the brief allows no questions during the week):
- Cache hit rate of 90% and the easy-request shares per task type in README.md are my estimates, not sourced numbers. They will be editable in the app.
- Meterline's 20% is applied last, to whatever list-price spend remains.
- Gemini caching is modelled as implicit caching only, so explicit-cache storage fees are left out.
- Together's batch discount is not modelled, because it only covers a list of models I did not verify.
- DeepSeek uses peak prices.
