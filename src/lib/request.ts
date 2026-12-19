import type { NextRequest } from "next/server";

// On Vercel the platform sets x-forwarded-for, so the first entry is the visitor.
export const clientIp = (request: NextRequest) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

/** SITE_URL in production, so links in emails never depend on a request header. */
export const siteUrl = (request: NextRequest) => (process.env.SITE_URL || request.nextUrl.origin).replace(/\/$/, "");

/** Parses a JSON body, refusing anything over `maxChars` before parsing. */
export async function readJson(request: NextRequest, maxChars: number): Promise<unknown> {
  const raw = await request.text();
  if (raw.length > maxChars) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
