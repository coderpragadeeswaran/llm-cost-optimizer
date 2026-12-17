"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { z } from "zod";
import { DraftLineSchema, emptyLine, type DraftLine } from "@/lib/workload/draft";

const KEY = "workload-lines-v1";
const CHANGE_EVENT = "workload-lines-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange); // other tabs
  window.addEventListener(CHANGE_EVENT, onChange); // this tab
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const readRaw = () => window.localStorage.getItem(KEY);
const readRawOnServer = () => null;

/** Parses what's stored; anything broken or from an old version starts fresh. */
function parse(raw: string | null): DraftLine[] {
  if (raw === null) return [emptyLine("line-1")];
  try {
    return z.array(DraftLineSchema).min(1).parse(JSON.parse(raw));
  } catch {
    return [emptyLine("line-1")];
  }
}

/**
 * Workload lines kept in localStorage so a reload doesn't lose them.
 * useSyncExternalStore reads storage only in the browser, so the server
 * render and the first client render match.
 */
export function useStoredLines(): [DraftLine[], (next: DraftLine[]) => void] {
  const raw = useSyncExternalStore(subscribe, readRaw, readRawOnServer);
  const lines = useMemo(() => parse(raw), [raw]);

  const setLines = useCallback((next: DraftLine[]) => {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return [lines, setLines];
}
