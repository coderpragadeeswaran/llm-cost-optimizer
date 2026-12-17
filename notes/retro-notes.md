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
