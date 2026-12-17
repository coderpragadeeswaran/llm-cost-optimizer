"use client";

import { useState } from "react";
import type { IntakeLine } from "@/lib/intake/validate";
import { MAX_INTAKE_CHARS } from "@/lib/intake/handle";

const EXAMPLE =
  "We send about 20,000 support chats a day to GPT-6.2 Sol, roughly 1,500 tokens in and 300 out, and every request starts with the same 1,000-token system prompt.";

interface Props {
  onLines: (lines: IntakeLine[]) => void;
  /** Called when the AI path fails, so the page can move focus to the form. */
  onFallback: () => void;
}

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "done"; count: number } | { kind: "error"; message: string };

export function IntakeBox({ onLines, onFallback }: Props) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data: unknown = await res.json();
      if (res.ok && typeof data === "object" && data !== null && "lines" in data && Array.isArray(data.lines)) {
        onLines(data.lines as IntakeLine[]);
        setStatus({ kind: "done", count: data.lines.length });
        return;
      }
      const message =
        typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
          ? data.message
          : "That didn't work. Please fill in the form instead.";
      setStatus({ kind: "error", message });
    } catch {
      setStatus({ kind: "error", message: "Couldn't reach the server. Please fill in the form instead." });
    }
    onFallback();
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="intake-text" className="block font-serif text-xl">
        Describe your LLM usage in one sentence
      </label>
      <textarea
        id="intake-text"
        rows={4}
        maxLength={MAX_INTAKE_CHARS}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={EXAMPLE}
        aria-describedby="intake-help"
        className="w-full rounded-sm border-2 border-ink bg-white/80 p-3 text-lg"
      />
      <div id="intake-help" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-soft">
        <button type="button" onClick={() => setText(EXAMPLE)} className="underline underline-offset-2">
          Try the example
        </button>
        <a href="#workload-form" className="underline underline-offset-2">
          Use the detailed form instead
        </a>
        <span className="figures ml-auto">
          {text.length}/{MAX_INTAKE_CHARS}
        </span>
      </div>
      <button
        type="submit"
        disabled={status.kind === "loading" || text.trim() === ""}
        className="rounded-sm bg-ink px-5 py-3 font-semibold text-paper disabled:opacity-50"
      >
        {status.kind === "loading" ? "Reading…" : "Fill in my workload"}
      </button>
      <p role="status" className="min-h-6 text-sm">
        {status.kind === "done" &&
          `Added ${status.count} line${status.count === 1 ? "" : "s"} below. Check anything marked inferred.`}
        {status.kind === "error" && <span className="text-pen">{status.message}</span>}
      </p>
    </form>
  );
}
