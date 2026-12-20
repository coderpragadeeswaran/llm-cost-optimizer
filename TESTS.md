# Tests

Run all of them with:

```bash
npm test
```

Run one file with `npx vitest run src/engine/optimize.test.ts`. They also run in GitHub Actions on every push to main, together with lint and the type check. There are 45 tests in 8 files.

## Cost engine, src/engine/optimize.test.ts

| Test | What it covers |
|---|---|
| prices the current model from list prices | A known line costs exactly what the list prices say. |
| downgrades to the cheapest model that meets the required tier | The model change picks the cheapest model in the right tier, and the top 3 never include a weaker tier. |
| keeps a frontier line on frontier models | A line that must stay frontier is never moved down. |
| prices caching on the recommended model, not the replaced one | Caching savings use the new model's cache prices. |
| routes the easy share to the cheapest small model | Routing sends the stated share to the cheapest basic model. |
| gives no batch savings for a provider without a batch API | No made-up batch savings. |
| finds only the Meterline discount when a line is already optimal | An optimal line shows only Meterline's 20%. |
| rejects shares outside 0..1 and unknown models | Bad input throws instead of giving a number. |
| lever savings add up exactly to current minus optimised | No double counting across the five levers. |
| matches a hand calculation of the chained levers | All five levers against a calculation done by hand. |
| workload totals equal the sum of its lines | Totals across many lines add up. |

## LLM output validation, src/lib/intake/validate.test.ts

| Test | What it covers |
|---|---|
| accepts a well-formed answer and keeps the inferred markers | A good answer becomes form lines with its guesses marked. |
| rejects a share above 1 instead of clamping it | Out-of-range numbers are refused, never quietly fixed. |
| rejects negative or fractional request counts | Request counts must be whole and not negative. |
| rejects a model id that is not in the price list | The model can't invent a model. |
| accepts a null model and marks it inferred so the user must pick one | An unknown model is left for the user to choose. |
| rejects wrong shapes, empty answers and too many lines | Broken JSON shapes and more than 10 lines are refused. |

## Intake route and guards

| File | Test | What it covers |
|---|---|---|
| src/lib/intake/handle.test.ts | falls back to the form when AI is off | No key means a clear message and the manual form. |
| | rejects text over the length limit without calling the model | The 1,000 character limit. |
| | rate-limits one IP and leaves others alone | The per-visitor limit. |
| | stops calling the model once today's spend cap is reached | The daily spend cap. |
| | turns a timeout into a fallback message | The 8 second timeout. |
| src/lib/intake/prompt.test.ts | is quoted word for word in PROMPTS.md | The prompt in the docs matches the code. |
| | strips our delimiter tags from user text | The visitor can't close the data block early. |
| src/lib/db/client.test.ts | switches saving off instead of crashing when SUPABASE_URL is mistyped | A bad setting can't break the build. |
| src/lib/guards/spend-cap.test.ts | swaps the booked worst case for the real cost, and resets at UTC midnight | How the in-memory spend counter books, settles and resets. |

## Results page, src/lib/results/results.test.ts

| Test | What it covers |
|---|---|
| prices complete lines and counts the incomplete ones it skipped | Half-filled lines are left out and counted. |
| returns null until one line is complete | No results from an empty form. |
| feeds the edited cache hit rate into the engine | An edit in the assumption ledger changes the result. |
| goes to honest mode when only Meterline's discount would save money | Under $50 a month of own savings shows "You're already efficient". |
| puts Meterline up front above $1,000 a month in savings | The Meterline offer threshold. |
| is twelve flat months with no growth | The growth slider at 1x. |
| averages the start and end level when traffic grows in a straight line | The growth slider at 3x. |
| says nothing is lost when the tier holds | The trade-off line. |
| steps down from the current bill and lands exactly on the optimised bill | The waterfall adds up. |
| handles a line with no traffic without dividing by zero | Zero requests gives zero cost and no broken chart. |
| leaves out a line with a negative number instead of pricing it | Negative numbers never reach the engine. |
| leaves out a line whose share is over 100% | Shares over 100% never reach the engine. |

## Saving reports and leads, src/lib/reports/handle.test.ts

| Test | What it covers |
|---|---|
| saves a valid workload and returns its public link | A report gets a /r/ link. |
| refuses a line with out-of-range numbers instead of storing it | Nothing bad is stored. |
| says saving is off when there is no database | The app still works without Supabase. |
| saves the lead and emails the report link without the company name | The email carries no company name. |
| keeps nothing when the hidden bot field is filled | Bots get a yes and nothing is saved. |
| still saves the lead when email isn't set up | A failed or missing email never loses a lead. |
| rejects a lead for a report that doesn't exist | Leads always point at a real report. |
