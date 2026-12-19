import { cacheLife } from "next/cache";
import { db } from "@/lib/db/client";
import { getReport, type StoredReport } from "./store";

/**
 * A saved report never changes, so it is cached for as long as Next allows.
 * Used by the report page, its metadata and its share images.
 */
export async function loadReport(id: string): Promise<StoredReport | null> {
  "use cache";
  cacheLife("max");
  const client = db();
  return client ? getReport(client, id) : null;
}
