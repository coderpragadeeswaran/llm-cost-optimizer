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

## 2026-12-18
- No build work. Only planned the next two days.

## 2026-12-19
- Reports and leads are in separate tables. The public page only reads reports, so a shared link can't leak an email even by mistake.
- The server runs the engine again when a report is saved instead of trusting totals from the browser.
- Report ids are 12 random bytes written as 16 URL-safe characters, short to share and too many to guess.
- The spend cap is now async so the same code works with the in-memory counter and the Supabase one. Booking the worst case in Supabase is one SQL statement, so two servers can't both get in under the cap.
- All tables have row level security on with no policies. Only the server, with the service role key, can read or write them.
- A saved report never changes, so it is cached with use cache and the longest cache life. The page, its metadata and both share images read it from there.
- The share image draws the torn edge with an inline SVG zigzag, because CSS border triangles didn't show up in next/og.
- Dead end: a page that streams inside Suspense answers 200 even when notFound is called. I kept the streaming and made the not found page clear instead.
- First real look at the app in a headless browser. The results page worked, with no console errors and the ledger edits changing the totals. Two layout problems on a phone were fixed.
- Evening: deployed on Vercel's free Hobby plan with Supabase and Resend. The email sends from Resend's test address, which only delivers to my own sign-up email until I verify a domain. No Anthropic key, so the one-sentence box is off live.
- The first build failed because the Supabase client was created when the intake route module loaded, and an invalid SUPABASE_URL throws there. Then saving failed with nothing in the logs. The real cause was using a key that can't write, fixed with the sb_secret_ key.

## 2026-12-20
- Every Supabase error now goes to console.error, so Vercel's logs show it. The visitor still gets the plain message.
- db() now catches a bad SUPABASE_URL, logs it and runs with saving off, instead of failing the build. A test stubs the env with an address missing https.
- Business docs are drafts for me to edit. Every number in UNIT_ECONOMICS.md and the week 1 targets in GTM.md are stated as assumptions, and the social proof in LANDING_COPY.md is labelled as mocked.
