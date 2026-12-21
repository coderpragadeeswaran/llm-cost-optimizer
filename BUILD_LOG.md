# Build log

The idea for how the tool works, the plan and the decisions are mine. On Day 1 I wrote them into a prompt file: six daily phases, the design direction and the rules, like prices only from official pages, small commits, no invented numbers and only testing what each phase changed. Claude, my AI coding assistant, writes most of the code from that plan. Hours below are the time I actually spent on it each day.

## Day 1 — 2026-12-16
**Hours worked:** 0.75
**Shipped today:** Wrote the plan and the rules for the whole project, then started Phase 1. The project was set up with Next.js, strict TypeScript, ESLint, Vitest and a GitHub Actions check that runs lint, type check and tests on every push. Collected prices for 20 models from 6 providers from their official pricing pages and listed every source in PRICING_SOURCES.md. Gave each model a quality tier from the Artificial Analysis leaderboard and wrote MODEL_TIERS.md. Built the cost engine with five levers in a fixed order: model change, routing, caching, batch and the Meterline discount. Wrote 11 tests, including one that proves the savings add up exactly to the total and one that checks all five levers against a calculation done by hand.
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
**Shipped today:** I decided to commit Phase 2 today and pull the results page forward by a day, and that my logs and notes should be in plain words with rupees. Committed the workload form and the plain-English intake. Claude drafted them at the end of Day 1 and they went in today. The form keeps every line in the browser so a reload loses nothing. The plain-English box sends the text to Claude Haiku 5.5 through our own server, checks every field it gets back and marks the guessed ones as inferred. It is limited to 1,000 characters, 5 requests a minute and 30 a day per visitor, and a daily spend cap that can never go above the limit in the brief. Then the results page went in, a day ahead of plan. It shows the bill as a corrected invoice with the old price struck through, a savings waterfall you can click for the sum behind each step, the top 3 models for each line with a link to the tier source, an assumption ledger where every number can be changed, a slider for traffic growth, an honest message when the savings are small, and a Meterline offer only when the savings are large.
**Learned:** The honest mode can't look at the total saving, because the Meterline discount always finds something. It has to look only at what the user can save on their own. I also learned to keep the AI answer checks separate from the AI schema, because the schema only fixes the shape and not whether the numbers make sense.
**Stuck on:** I don't have an API key yet, so the intake prompt has only been tested with hand-written answers. Nobody had looked at the results page in a real browser yet. It was only checked through a render test.
**Tomorrow:** Saving reports and leads in Supabase, the email with the report link, a public link for each report and the preview image for sharing.

## Day 3 — 2026-12-18
**Hours worked:** 0
**Shipped today:** Nothing was built or committed. I only checked what was left and planned the next two days.
**Learned:** Nothing new on the project.
**Stuck on:** Nothing, I just didn't get to it.
**Tomorrow:** Commit the saving and sharing work and do the polish phase.

## Day 4 — 2026-12-19
**Hours worked:** 2.25
**Shipped today:** I planned the rest of the week: Phases 4 and 5 today, the business documents on 20 Dec and the customer conversations that evening. In the morning I committed saving and sharing. Claude drafted it at the end of Day 2 and it went in today. A visitor can now save a report after seeing the results. The workload goes to a reports table in Supabase and the email, company and role go to a separate leads table, so the public report link only shows models, volumes and savings. Resend sends the report link by email, and a shared link shows a receipt-style preview image on X and LinkedIn. The daily AI spend counter now lives in Supabase so every server counts against the same cap. Then the polish phase: the app was clicked through in a headless browser for the first time, which found badges that broke across lines on a phone and waterfall labels too small to read on a phone. Both are fixed, the form now says why a line isn't priced yet, a report link that doesn't exist gets a proper page, and there are three new edge case tests. ARCHITECTURE.md and TESTS.md are written, and the README has screenshots, the Lighthouse scores and five decisions. In the evening I deployed it myself. I created the Supabase project and ran the SQL migration, set up Resend, connected the repo to Vercel, added the environment variables and redeployed. Then I tested the live site: the results page, the honest mode message, saving a report, the share link and the email.
**Learned:** Lighthouse only sees the first screen, so the results page had to be checked another way, by filling in a workload in a headless browser and running axe on it. On the live site I learned that Supabase now has two kinds of keys, and only the secret one that starts with sb_secret_ can write to the tables.
**Stuck on:** The first deploy failed to build because my SUPABASE_URL value wasn't a plain https address. After fixing that, saving failed with a friendly error and nothing in the Vercel logs, because the code hid the real error. The cause was the key, and switching to the secret key fixed it. I skipped the Anthropic key because it needs paid credit, so the one-sentence box is off on the live site and the form is used instead. The Lighthouse scores are still from a local build.
**Tomorrow:** Log every Supabase error so problems show up in Vercel, then the business documents: GTM, unit economics, landing copy and metrics. Real customer conversations in the evening.

## Day 5 — 2026-12-20
**Hours worked:** 0.75
**Shipped today:** Fixed the two problems I ran into during last night's deploy. Every Supabase error is now written to the server logs, and a mistyped SUPABASE_URL now turns saving off with a clear log line instead of breaking the build, with a test for it. Wrote the business documents for me to edit: GTM.md with who the tool is for and how to get the first 100 users, UNIT_ECONOMICS.md with the maths for what a customer is worth and what 1M dollars of ARR needs, LANDING_COPY.md and METRICS.md. Drafted RETRO.md from my running notes. Added the live link to the README and checked that all 14 required files are in the repo. I ran PageSpeed Insights on the live site on mobile and got 100 for performance, accessibility, best practices and SEO, and added the scores to the README. I also checked that the report email from the live site arrived in my inbox. During the day I talked to three people about how they use and pay for AI tools: Santhoshkumar at 9:30 AM and Sriram at 10:30 AM, about 10 minutes each, and a team at Techknowledgey at 1:45 PM for about 15 minutes.
**Learned:** Working through the unit economics showed that 1M dollars of ARR is easy on revenue but thin on profit, because Meterline resells capacity at a small margin. Reaching it in a healthy way needs bigger customers or charging for the routing gateway too. From the customer talks, everyone wants proof that a cheaper model gives similar results on their own work before they'd switch.
**Stuck on:** Two of the three people pay for subscriptions like Claude Code and Codex, not API calls, so my tool can't re-price their bills yet. That was the most useful thing I heard today.
**Tomorrow:** Put the customer conversation notes in the repo, go over RETRO.md and my self-rating, record the demo video and submit the form.

## Day 6 — 2026-12-21
**Hours worked:** 0.25
**Shipped today:** Put the notes from yesterday's three customer conversations into CUSTOMER_CONVERSATIONS.md, with what each person said and what I learned, and added USER_INTERVIEWS.md pointing to them. Did a last check that all 14 required files are in the repo, CI is green and the live site works. The last step today is submitting the form.
**Learned:** The customer talks were the most useful part of the week. Everyone wanted proof on their own work before trusting a cheaper model, and two of the three pay for subscriptions instead of API calls, which my tool doesn't cover yet.
**Stuck on:** Nothing blocking. The bonus CSV import and a live spot check that runs a real prompt on two models are left for later.
**Tomorrow:** If I had more time, the first thing I'd build is that spot check, because it answers the trust question every person raised.

Money spent so far: ₹0. Everything runs on free tiers. No AI API calls have been made, because the Anthropic key was skipped.
