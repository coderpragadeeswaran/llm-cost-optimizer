# Model quality tiers

The engine only recommends a model whose tier meets the line's quality need. Tiers live in `src/data/tiers.ts`.

## Source
Artificial Analysis Intelligence Index, LLM leaderboard: https://artificialanalysis.ai/leaderboards/models — read 2026-12-16. It is a public, independent composite of reasoning, knowledge, maths and coding evaluations, and it scores all six providers on one scale, which a single provider's own claims cannot do.

## Cut-offs
- **Frontier:** index 59 or higher
- **Strong:** index 45 to 58
- **Basic:** below 45, or not yet scored

## Tiers

| Model | Provider | Index | Tier |
|---|---|---|---|
| Claude Fable 5.2 | Anthropic | 65 | frontier |
| GPT-6.3 Astra | OpenAI | 64 | frontier |
| Gemini 4 Neon | Google | 62 | frontier |
| Gemini 4 Carbon | Google | 60 | frontier |
| Claude Opus 5.5 | Anthropic | 59 | frontier |
| GPT-6.2 Sol | OpenAI | 57 | strong |
| Claude Sonnet 5.5 | Anthropic | 55 | strong |
| Gemini 4 Hydrogen | Google | 54 | strong |
| GPT-6.1 Terra | OpenAI | 51 | strong |
| DeepSeek V4.1 Flash | DeepSeek | 41 | basic |
| Claude Haiku 5.5 | Anthropic | 37 | basic |
| GPT-6 Luna | OpenAI | 28 | basic |
| Mistral Large 4 | Mistral | 26 | basic |
| Meta Muse Spark Open | Together | 25 | basic |
| DeepSeek V4 Pro | DeepSeek | 23 | basic |
| Gemini 3.5 Flash-Lite | Google | 12 | basic |
| Meta Muse Glimmer 30B | Together | 6 | basic |
| Mistral Small 4 | Mistral | 4 | basic |
| Ministral 3 (3B) | Mistral | not scored | basic |
| Qwen3.5 9B | Together | not scored | basic |

## Which tier a line needs

| Quality need | Classification / extraction | Every other task type |
|---|---|---|
| Must stay frontier | frontier | frontier |
| Good enough | basic | strong |
| Cheapest that works | basic | basic |

## Where I had to use judgment
- **The cut-offs are mine.** The leaderboard gives scores, not tiers. Frontier starts at 59 because the top five models sit at 59–65 and there is a gap to the next group. Moving the line to 57 would make GPT-6.2 Sol frontier and change some recommendations.
- **Reasoning effort differs between rows.** The leaderboard scores each model at its own effort setting (for example "Max", "High" or "Xhigh"). A model run at lower effort in production may score lower than its tier suggests.
- **"Pro" is not always better.** DeepSeek V4 Pro scores 23 and the newer V4.1 Flash scores 41, so Flash is ranked above Pro despite the names.
- **Unscored models are basic.** Ministral 3 (3B) and Qwen3.5 9B have no index score yet. Treating them as basic is the safe choice, since basic is only used for easy requests and "cheapest that works" lines.
- **"Good enough" for classification accepts basic.** Short-label tasks like tagging and extraction are where small models are routinely used. For chat, summarisation, code, RAG and agentic work, "good enough" requires strong.
- **One general score is a simplification.** A model can be stronger at code than at chat. A per-task score would be better, but no single public source covers all 20 models per task, so the engine uses the general index plus the task rule above.
