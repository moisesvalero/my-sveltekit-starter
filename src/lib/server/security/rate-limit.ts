export interface RateLimitOptions {
  limit: number;
  windowMs: number;
  trustedProxyHops?: number;
}

const MAX_STORE_ENTRIES = 10_000;

/**
 * In-memory fixed-window rate limiter with bounded size and expired-entry eviction.
 * Note: For multi-instance or serverless production traffic, back this with a shared store
 * (e.g. Upstash Redis or PostgreSQL) so limits apply consistently across isolates.
 */
const memoryStore = new Map<string, { count: number; resetAt: number }>();

function pruneStore(now: number): void {
  if (memoryStore.size < MAX_STORE_ENTRIES) {
    return;
  }

  for (const [k, v] of memoryStore) {
    if (v.resetAt <= now) {
      memoryStore.delete(k);
    }
  }

  while (memoryStore.size >= MAX_STORE_ENTRIES) {
    const oldestKey = memoryStore.keys().next().value;
    if (oldestKey === undefined) break;
    memoryStore.delete(oldestKey);
  }
}

export function resetRateLimitStore(): void {
  memoryStore.clear();
}

export function getClientIp(req: Request, trustedProxyHops = 1): string {
  const realIp = req.headers.get('x-real-ip')?.trim();
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (!forwardedFor) {
    return realIp || '127.0.0.1';
  }

  const ips = forwardedFor
    .split(',')
    .map((ip) => ip.trim())
    .filter(Boolean);

  if (ips.length === 0) {
    return realIp || '127.0.0.1';
  }

  const hops = Math.max(1, trustedProxyHops);
  const index = Math.max(0, ips.length - hops);
  return ips[index] || '127.0.0.1';
}

export function checkRateLimit(
  key: string,
  options: RateLimitOptions = { limit: 60, windowMs: 60000, trustedProxyHops: 1 }
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = memoryStore.get(key);

  if (!entry || entry.resetAt <= now) {
    if (entry) {
      memoryStore.delete(key);
    } else {
      pruneStore(now);
    }

    const resetAt = now + options.windowMs;
    memoryStore.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: Math.max(0, options.limit - 1),
      resetAt
    };
  }

  if (entry.count >= options.limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt
    };
  }

  entry.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, options.limit - entry.count),
    resetAt: entry.resetAt
  };
}
