# Pricing sources

Every price in `src/data/pricing.ts` comes from the official pricing page below. All prices are USD per 1M tokens, list price, standard (non-priority) tier. All were checked on 2026-12-16.

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (Astra / Sol / Terra / Luna): write $10 / $2.50 / $1.25 / $0.125, read $0.40 / $0.10 / $0.05 / $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Batch: 50% off input, output and cache prices — https://developers.openai.com/api/docs/pricing?latest-pricing=batch — checked 2026-12-16
- Note: these prices apply to prompts up to 272K tokens. Longer prompts cost more, and the engine warns when a line goes over.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K tokens) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (Fable / Opus / Sonnet / Haiku, 5-minute cache): write $10 / $5 / $2.50 / $0.125, read $0.20 / $0.20 / $0.10 / $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Batch: 50% off input and output; the page says batch and caching discounts combine — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

## Google Gemini
- Gemini 4 Neon: input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Prompt caching (Neon / Carbon / Hydrogen / 3.5 Flash-Lite): write = normal input price (implicit caching), read $0.15 / $0.20 / $0.075 / $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Batch: 50% off input, output and cache prices — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Note: ai.google.dev/gemini-api/docs/pricing redirects to this page. Explicit context caching also charges hourly storage (for example $1 per 1M tokens per hour on 3.5 Flash-Lite); the engine models implicit caching only, so storage is not included.

## Mistral
- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Ministral 3 (3B): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Prompt caching: read $0.07 per 1M tokens on Large 4; no cache price listed for Small 4 or Ministral 3 (3B); no write price listed — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Batch: 50% off (the page's Batch tab shows exactly half of every standard price) — https://docs.mistral.ai/inference/pricing — checked 2026-12-16

## DeepSeek
- DeepSeek V4 Pro (`deepseek-v4-pro`): input $1.32 / output $3.96 per 1M tokens (peak) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek V4.1 Flash (`deepseek-flash`): input $0.30 / output $1.20 per 1M tokens (peak) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Prompt caching: write = cache-miss input price, read $0.044 (V4 Pro) / $0.006 (V4.1 Flash) per 1M tokens (peak) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Note: off-peak prices are half. Peak is 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday. The engine uses peak prices so it never overstates DeepSeek savings. No batch API is listed.

## Together AI (hosted open-weight)
- Meta Muse Spark Open 816B A42B: input $1.25 / output $4.25 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Meta Muse Glimmer 30B: input $0.35 / output $1.50 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Prompt caching: read $0.15 (Muse Spark Open) / $0.04 (Muse Glimmer 30B) per 1M tokens; none listed for Qwen3.5 9B — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Batch: Together offers 50% off only on a list of models that was not checked, so the engine applies no batch discount here.
- Note: the brief suggests Llama on Groq or Together. Groq's models page lists its Llama models as "contact sales" with no public price, and Together's serverless list has no Llama model today, so Together's Meta Muse and Qwen models are used instead.
