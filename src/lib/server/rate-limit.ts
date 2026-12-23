const buckets = new Map<string, number[]>();
const WINDOW_MS = 60_000;

function configuredLimit(): number {
  const raw = Number(process.env.RATE_LIMIT_PER_MINUTE);
  if (Number.isFinite(raw) && raw >= 1) return Math.min(200, Math.floor(raw));
  return 20;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(key: string, now: number = Date.now()): RateLimitResult {
  const limit = configuredLimit();
  const cutoff = now - WINDOW_MS;
  const previous = buckets.get(key) ?? [];
  const recent = previous.filter((timestamp) => timestamp > cutoff);

  if (recent.length >= limit) {
    buckets.set(key, recent);
    const retryAfterSeconds = Math.max(1, Math.ceil((recent[0] + WINDOW_MS - now) / 1000));
    return { allowed: false, limit, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(key, recent);

  // Opportunistic cleanup so the in-memory map cannot grow forever.
  if (buckets.size > 5000) {
    for (const [bucketKey, timestamps] of buckets) {
      if (!timestamps.some((timestamp) => timestamp > cutoff)) buckets.delete(bucketKey);
    }
  }

  return { allowed: true, limit, remaining: Math.max(0, limit - recent.length), retryAfterSeconds: 0 };
}

export function clientKeyFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || headers.get("cf-connecting-ip")?.trim() || "local";
}

export function resetRateLimitStoreForTests(): void {
  buckets.clear();
}
