# Build log

I build this with Claude as my coding assistant. I set the direction and decide what goes in, and Claude writes most of the code. Hours below are the time I actually spent on it each day.

## Day 1 — 2026-12-16
**Hours worked:** 0.75
**Shipped today:** Read the brief and set up the project with Next.js, strict TypeScript, ESLint, Vitest and a GitHub Actions check that runs lint, type check and tests on every push. Collected prices for 20 models from 6 providers from their official pricing pages and listed every source in PRICING_SOURCES.md. Gave each model a quality tier from the Artificial Analysis leaderboard and wrote MODEL_TIERS.md. Built the cost engine with five levers in a fixed order: model change, routing, caching, batch and the Meterline discount. Wrote 11 tests, including one that proves the savings add up exactly to the total and one that checks all five levers against a calculation done by hand.
**Learned:** The levers have to run one after another, each on what the last one left. If you add them up separately, caching gets priced on a model you are about to drop and the saving comes out about 8 times too high. Providers give the batch discount on top of the cache price. Next.js only creates some of its types when you build or run it, so a plain type check fails until you run next typegen first.
**Stuck on:** Groq no longer shows public prices for its Llama models, so I used Together for the open-weight option. An old saved copy of Mistral's pricing page had different models and prices, so I went back to the live page. Pages 2 to 5 of the submission form need a Google sign-in, so I have only read the first page.
**Tomorrow:** The workload form, the plain-English box with checks on what the AI returns, a rate limit and a daily spend cap.

A few things I had to assume because the brief allows no questions this week:
- A 90% cache hit rate and the share of easy requests per task type are my own estimates. They can be changed in the app.
- The Meterline discount is applied last, to whatever is left.
- Gemini caching is treated as automatic caching only, so storage fees for explicit caches are left out.
- Together's batch discount is left out because I could not confirm which models it covers.
- DeepSeek is priced at its peak rate so its savings are never overstated.

## Day 2 — 2026-12-17
**Hours worked:** 0.25
**Shipped today:** Committed the workload form and the plain-English intake. Claude drafted them at the end of Day 1 and they went in today. The form keeps every line in the browser so a reload loses nothing. The plain-English box sends the text to Claude Haiku 5.5 through our own server, checks every field it gets back and marks the guessed ones as inferred. It is limited to 1,000 characters, 5 requests a minute and 30 a day per visitor, and a daily spend cap that can never go above the limit in the brief. Then I built the results page, a day ahead of plan. It shows the bill as a corrected invoice with the old price struck through, a savings waterfall you can click for the sum behind each step, the top 3 models for each line with a link to the tier source, an assumption ledger where every number can be changed, a slider for traffic growth, an honest message when the savings are small, and a Meterline offer only when the savings are large.
**Learned:** The honest mode can't look at the total saving, because the Meterline discount always finds something. It has to look only at what the user can save on their own. I also learned to keep the AI answer checks separate from the AI schema, because the schema only fixes the shape and not whether the numbers make sense.
**Stuck on:** I don't have an API key yet, so the intake prompt has only been tested with hand-written answers. The remote browser can't open a local server, so I checked the results page by rendering it in a test instead of looking at it.
**Tomorrow:** Saving reports and leads in Supabase, the email with the report link, a public link for each report and the preview image for sharing.

Money spent so far: ₹0. Everything runs on free tiers and no AI calls have been made yet.
