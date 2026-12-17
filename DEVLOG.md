# Dev log

A short diary of technical decisions and dead ends. It matches BUILD_LOG.md.

## 2026-12-16
- The engine turns each line into a few segments, each with a model, a number of requests, an input price and a batched share. The model change picks the model, routing splits it in two, caching lowers each input price, batch sets the batched share and Meterline takes its discount off the total. Each lever records the cost before and after it, so the five savings always add up to the total.
- The engine never suggests a more expensive model. If a line's model is below the tier it asks for, it keeps the model and shows a warning, because this is a tool for saving money.
- OpenAI prices hold up to 272K input tokens and Haiku 5.5 prices up to 100K. Models are left out of the suggestions when a line's prompts are longer than that.
- Tiers use one general score per model from the Artificial Analysis leaderboard plus one rule: good enough means a basic model is fine for classification and extraction only. No public source scores all 20 models task by task.
- Dead end: Groq as the open-weight provider, because its Llama models have no public price. Moved to Together.
- Dead end: an old saved copy of Mistral's pricing page with an older model on it. I only use live pages now.
- Vitest 5 needs Node types version 22, and the type check now runs next typegen first.

## 2026-12-17
- The AI output is checked twice. The schema sent to the model fixes the shape, then our own Zod schema checks the ranges. If anything is off the whole answer is thrown away and the user gets the manual form.
- The daily spend cap books the worst case before each AI call and settles to the real cost after it, so many calls at once can't go over the cap.
- The rate limit and spend counter live in server memory for now. They move to Supabase with the rest of the data.
- Results are worked out in the browser from the same engine, so editing the assumption ledger updates the page straight away with no server call.
- Honest mode looks at the saving without Meterline. Meterline takes 20% off any bill, so counting it would always show a saving.
- The waterfall is plain SVG drawn by hand. Each step can be clicked or reached with the keyboard, and the same numbers are listed as text for screen readers.
- The routing split is now stored on each line so it can be edited in the ledger. Old saved lines without it still load and use the default.
