/**
 * Fixed-window request counter per key (we key by IP).
 *
 * Kept in memory, so each server instance counts on its own and a restart
 * resets it. That is enough to stop one visitor hammering the endpoint;
 * the daily spend cap is the hard limit on money.
 */
export interface RateLimiter {
  /** Records one attempt. Returns false when the key is over its limit. */
  allow(key: string): boolean;
}

export function createRateLimiter(limit: number, windowMs: number, now: () => number = Date.now): RateLimiter {
  const windows = new Map<string, { start: number; count: number }>();

  return {
    allow(key) {
      const t = now();
      const w = windows.get(key);
      if (!w || t - w.start >= windowMs) {
        windows.set(key, { start: t, count: 1 });
        return true;
      }
      if (w.count >= limit) return false;
      w.count += 1;
      return true;
    },
  };
}
