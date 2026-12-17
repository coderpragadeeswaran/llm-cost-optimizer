# Model quality tiers

The engine only suggests a model whose tier is good enough for the line. The tiers are kept in src/data/tiers.ts.

## Source
The Artificial Analysis Intelligence Index on their LLM leaderboard, read on 2026-12-16: https://artificialanalysis.ai/leaderboards/models

It is a public, independent score that mixes reasoning, knowledge, maths and coding tests, and it puts all six providers on one scale. A provider's own claims can't do that.

## Cut-offs
- Frontier: a score of 59 or more
- Strong: 45 to 58
- Basic: below 45, or no score yet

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

| Quality need | Classification and extraction | Every other task type |
|---|---|---|
| Must stay frontier | frontier | frontier |
| Good enough | basic | strong |
| Cheapest that works | basic | basic |

## Where I had to use judgment
- The cut-offs are mine. The leaderboard gives scores, not tiers. Frontier starts at 59 because the top five models sit between 59 and 65 and then there is a gap. Moving the line down to 57 would make GPT-6.2 Sol frontier and change some suggestions.
- Each model on the leaderboard is scored at its own reasoning setting, like High or Max. A model run at a lower setting in production may do worse than its tier suggests.
- Pro is not always better. DeepSeek V4 Pro scores 23 and the newer V4.1 Flash scores 41, so Flash ranks higher despite the names.
- Models with no score yet, Ministral 3 3B and Qwen3.5 9B, are treated as basic. That is the safe choice because basic models only get easy requests and lines that ask for the cheapest option.
- Good enough means a basic model is fine for classification and extraction, where small models are used all the time. For chat, summaries, code, document Q&A and agents it means strong.
- One general score is a simplification. A model can be better at code than at chat, but no public source scores all 20 models task by task, so the engine uses the general score plus the rule above.
