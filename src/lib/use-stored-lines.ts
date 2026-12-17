"use client";

import { z } from "zod";
import { DEFAULT_ASSUMPTIONS } from "@/engine/assumptions";
import { DraftLineSchema, emptyLine, type DraftLine } from "@/lib/workload/draft";
import { useStored } from "./use-stored";

const LinesSchema = z.array(DraftLineSchema).min(1);
const FIRST_LINES: DraftLine[] = [emptyLine("line-1")];

export function useStoredLines() {
  return useStored("workload-lines-v1", LinesSchema, FIRST_LINES);
}

const SettingsSchema = z.object({ cacheHitRate: z.number().min(0).max(1) });
export type Settings = z.infer<typeof SettingsSchema>;
const DEFAULT_SETTINGS: Settings = { cacheHitRate: DEFAULT_ASSUMPTIONS.cacheHitRate };

/** Global assumptions the user can edit in the assumption ledger. */
export function useStoredSettings() {
  return useStored("workload-settings-v1", SettingsSchema, DEFAULT_SETTINGS);
}
