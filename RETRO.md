# Retro

## 1. The hardest bug

The hardest one came when I deployed on the evening of 19 Dec, because everything had passed locally and still broke live.

First the Vercel build failed with "Invalid supabaseUrl". The SUPABASE_URL value I had pasted into Vercel wasn't a plain https address. The app created its Supabase client as soon as the intake route loaded, so one bad setting stopped the whole build, even though the intake box doesn't need Supabase to build. Fixing the value got the build through.

Then saving a report failed with "Couldn't save the report just now". This was the frustrating part, because the Vercel logs showed nothing. The code caught the Supabase error and turned it into a friendly message for the visitor, but it never wrote the real error anywhere. So I had to guess. The most likely cause was the key, and it was: I had to use the secret key that starts with sb_secret_, not the publishable one. After that, saving, the share link and the email all worked.

Two fixes came out of it on 20 Dec. Every Supabase error is now written to the server logs, so next time the reason shows up in Vercel straight away. And a mistyped SUPABASE_URL now switches saving off with a clear log line instead of failing the build, with a test for it.

What I learned is that a friendly error for the user still needs an honest error for the developer. Hiding errors makes a tool look calm and makes it very hard to fix.

## 2. A decision I reversed

On Day 1 I planned to use Groq for the open-weight models, because the brief names Llama on Groq and it is known for speed. When the pricing data was being built, Groq's pricing page no longer listed a public per-token price for its Llama models. It said to contact sales.

That broke a rule I had set for the whole project: every price has to come from an official public page, with the date it was checked, because the reviewers and the users need to be able to check it. A price from memory or from a third-party blog would be a guess dressed up as a fact.

So I switched to Together AI, which publishes its prices. Its serverless list had no Llama model at the time, so the open-weight option became Together's Meta Muse and Qwen models. I wrote the reason in BUILD_LOG and PRICING_SOURCES so it isn't a silent change.

The cost of the reversal is that the app doesn't match the brief's example exactly. I think that is the right trade. A smaller set of models with prices anyone can check is worth more than the exact model the brief named with a price I can't source. If Groq publishes prices again, adding it is one entry in the pricing file.

## 3. How the intake prompt evolved

The intake turns one sentence into form lines. From the start I wanted the model to give the shape and my code to check the numbers, because structured output only promises the JSON shape, not that a share is between 0 and 1.

The first version reused the form's Zod schema for those checks. That broke on one kind of input: a sentence that names a model we don't price, like "we use an internal fine-tuned model for 2,000 requests a day". A validation test with a hand-written answer for that case caught it, not a live call. The right answer there is a null model, so the user picks one. But the form's schema requires a real model, so the whole answer was rejected and the user lost the numbers that were correct.

The first fix swapped the null for a real model id just to run the range checks, then put the null back. It worked, but it was hard to explain and could hide a bug. I replaced it with a schema that extends the form's schema and allows a missing model. The field is then marked inferred so the user has to choose.

Other changes came from the same thinking. The defaults for caching and batching became zero, because guessing high there would invent savings. The visitor's text is wrapped in tags that the code strips from the text, so it can't close the block early.

To be honest about the limits: the prompt has only been tested with hand-written answers, because I didn't buy API credit for a live key. The app runs with the box switched off and the form still works. PROMPTS.md says the same.

## 4. How I used AI coding tools

I used Claude for almost all of the code and the first drafts of the docs. My part was the plan and the decisions. I wrote the prompt file that split the work into daily phases with rules, like prices only from official pages, Conventional Commits, no invented numbers and only testing what each phase changed. Each day I decided what to ship and what to leave, and I did the account setup and the live testing myself.

It was wrong more than once, and the useful thing was catching it.

On Day 1 it wrote a test expecting the engine to move a frontier line from DeepSeek to a more expensive Gemini model. But the engine is a savings tool and never recommends something more expensive. The test failed, and when we looked, the test was wrong, not the code. It became a test for the "below the tier you asked for" warning instead.

The bigger one was during deployment. The code it wrote caught Supabase errors and showed a friendly message without logging anything. When saving failed live, the logs were empty and we had to guess the cause. That design choice made debugging much slower, and the fix the next day was to log every database error.

It also could not open the page in a real browser until Day 4, so the results page was only checked through a render test at first. When it finally clicked through it in a headless browser, two layout bugs on phones showed up right away. Lesson: a passing test is not the same as seeing it work.

## 5. Self-rating

This is a draft. I still need to go over these numbers myself before submitting.

- Discipline, 6: small commits spread over the week with a log entry for every day, but I did no work on 18 Dec and most days were short. Writing the rules into the prompt file on Day 1 is what kept the project on track.
- Code quality, 8: small files, strict types, one pure engine with tests, every boundary checked with Zod, though some of the first error handling hid problems.
- Design sense, 7: the corrected invoice and the waterfall make the result easy to read, but the share image still uses a plain font.
- Problem-solving, 7: the live deploy problems got fixed the same evening, but it took guessing because the errors weren't logged.
- Product thinking, 8: honest mode, the editable assumption ledger and keeping contact details off the shared page all come from thinking about why someone would trust this tool.
