import type { QualityNeed, TaskType } from "@/engine/types";

// Labels shown in the form. The ids match the engine's types.
export const TASK_TYPE_OPTIONS = [
  { id: "chat", label: "Chat" },
  { id: "classification", label: "Classification / extraction" },
  { id: "summarisation", label: "Summarisation" },
  { id: "code", label: "Code generation" },
  { id: "rag", label: "RAG / Q&A" },
  { id: "agentic", label: "Agentic" },
] as const satisfies readonly { id: TaskType; label: string }[];

export const QUALITY_OPTIONS = [
  { id: "frontier", label: "Must stay frontier" },
  { id: "good-enough", label: "Good enough" },
  { id: "cheapest", label: "Cheapest that works" },
] as const satisfies readonly { id: QualityNeed; label: string }[];

export const TASK_TYPES = TASK_TYPE_OPTIONS.map((o) => o.id);
export const QUALITY_NEEDS = QUALITY_OPTIONS.map((o) => o.id);
