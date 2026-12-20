# Retro notes

Notes I keep during the week so RETRO.md is based on what really happened.

## 2026-12-16
- Bug: the type check failed because Next.js creates some types only on build. The type check script now runs next typegen first.
- Bug: Vitest 5 would not install with Node types version 20. Moved to 22 to match the Node version.
- Decision: Together instead of Groq for the open-weight models, since Groq shows no public prices.
- Decision: DeepSeek at peak prices so its savings are never overstated.
- AI help: Claude wrote one test expecting the engine to move a line to a more expensive model. The engine never does that, so the test was wrong and not the code. It now checks the warning instead.
- AI help: the hand calculation in the test that runs all five levers matched the engine the first time.
- Prices: an old saved copy of Mistral's page didn't match the live one. Lesson learned, always use the live page.

## 2026-12-17
- Decision: honest mode ignores the Meterline discount, otherwise every bill would look like it has savings.
- Decision: the results page came a day early, so tomorrow can go to saving and sharing reports.
- AI help: Claude drafted the intake, the form and the results page from my direction.
- Problem: no way to look at the page in a browser from here, so it was checked through a render test. I still need to click through it myself.
- Money spent so far: ₹0.

## 2026-12-18
- No build work, only planning.

## 2026-12-19
- Bug: on a phone the badges in the assumption ledger broke in the middle, like YOU on one line and ENTERED on the next. Fixed by keeping each badge on one line.
- Bug: the waterfall labels were about 6 pixels tall on a phone because the chart scales down. Made them bigger.
- Bug: the share image's torn edge didn't show, because next/og ignored the CSS border trick. Drew it as an SVG instead.
- Dead end while testing: an old server was still running on the same port, so the new build's files gave errors. Killing every Next process fixed it. Worth remembering when something works and then suddenly doesn't.
- Decision: keep contact details in their own table so the public report can never show them.
- AI help: Claude drafted saving and sharing at the end of Day 2. Today it opened the app in a headless browser for the first time, which is how the two phone bugs were found.
- Deploy, evening: the build failed on a SUPABASE_URL that wasn't a plain https address. Then saving failed with an empty log, because the code hid the error. Took guessing to find it was the key. Switching to the sb_secret_ key fixed it.
- Decision: skipped the Anthropic key since it needs paid credit. The app works without it.

## 2026-12-20
- Fix: log every Supabase error, and don't let a bad SUPABASE_URL break the build. Both came straight out of last night.
- Learned from the unit economics: 1M ARR is easy on revenue and thin on profit for a capacity reseller.
- Customer conversations tonight, written up tomorrow.
