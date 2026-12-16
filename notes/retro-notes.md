# Retro notes (running, for RETRO.md)

Raw notes kept during the week so the final RETRO.md answers are real.

## 2026-12-16 (Day 1)
- **Bugs:** `tsc --noEmit` failed on the `LayoutProps` global. Next.js generates route types only on dev, build or `next typegen`, so the typecheck script now runs `next typegen` first.
- **Bugs:** installing Vitest 5 failed on a peer range: it needs `@types/node` 22+, and the scaffold had 20. Bumped to 22 to match the Node version.
- **Decisions:** switched the open-weight provider from Groq to Together, because Groq lists its Llama models as "contact sales" with no public price.
- **Decisions:** DeepSeek uses peak prices so the tool never overstates DeepSeek savings.
- **AI tools:** Claude wrote a first batch-test that asserted the engine would upgrade a frontier line on DeepSeek to Gemini. The engine never upgrades (it only looks for savings), so the test was wrong, not the code. Rewrote it to check the "below tier" warning instead.
- **AI tools:** the hand-worked calculation in the chained-levers test (Fable → Terra, routing, caching, batch, Meterline = $436.6336) matched the engine on the first run.
- **Pricing:** a stored copy of Mistral's pricing page showed different models and prices (Large 3 at $0.50/$1.50) from the live page (Large 4 at $0.70/$2.10). Used the live page. Lesson: check prices on the live page, not cached copies.
