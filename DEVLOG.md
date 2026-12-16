# Dev log

Short technical diary of decisions and dead ends. Kept consistent with BUILD_LOG.md.

## 2026-12-16
- **Engine shape:** each line becomes a list of segments (model, requests, effective input price, batched share). Downgrade picks the model, routing splits it into two segments, caching lowers each segment's input price, batch sets each segment's batched share, and Meterline scales the total. Each lever records cost before minus cost after, so the five savings always sum to the total.
- **Never upgrade:** if a line's current model is below the tier it asks for, the engine keeps it and warns, because this is a savings tool and an upgrade would show negative savings.
- **Price bands:** OpenAI prices hold up to 272K input tokens and Haiku 5.5's up to 100K. Models are left out of recommendations when a line's prompts exceed their band, and a warning flags a current model that is over it.
- **Tiers:** one general score per model (Artificial Analysis index) plus a task rule: "good enough" accepts basic models only for classification/extraction. No single public source scores all 20 models per task.
- **Dead end:** Groq as the open-weight provider. Its Llama models have no public price. Switched to Together AI.
- **Dead end:** a cached copy of Mistral's pricing page. It listed Mistral Large 3 at $0.50/$1.50; the live page lists Large 4 at $0.70/$2.10. Only live pages are used now.
- **Tooling:** Vitest 5 needs `@types/node` 22+; `typecheck` runs `next typegen` first so `LayoutProps` exists.
