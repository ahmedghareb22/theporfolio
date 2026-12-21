import { SECURITY_CONFIG } from '@/lib/constants';

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check(identifier: string): Promise<RateLimitResult>;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

/**
 * In-memory fixed-window rate limiter abstraction.
 * Swap this implementation for Upstash Redis (@upstash/ratelimit) in multi-instance production.
 */
export class InMemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, BucketEntry>();
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly maxBuckets = 5000;

  constructor(options: { maxRequests: number; windowMs: number }) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
  }

  async check(identifier: string): Promise<RateLimitResult> {
    const now = Date.now();
    this.evictExpired(now);

    const existing = this.buckets.get(identifier);
    if (!existing || existing.resetAt <= now) {
      const resetAt = now + this.windowMs;
      this.buckets.set(identifier, { count: 1, resetAt });
      return {
        allowed: true,
        limit: this.maxRequests,
        remaining: Math.max(0, this.maxRequests - 1),
        resetAt,
        retryAfterSeconds: Math.ceil(this.windowMs / 1000),
      };
    }

    if (existing.count >= this.maxRequests) {
      return {
        allowed: false,
        limit: this.maxRequests,
        remaining: 0,
        resetAt: existing.resetAt,
        retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      limit: this.maxRequests,
      remaining: Math.max(0, this.maxRequests - existing.count),
      resetAt: existing.resetAt,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  private evictExpired(now: number): void {
    if (this.buckets.size < this.maxBuckets) {
      return;
    }

    for (const [key, entry] of this.buckets.entries()) {
      if (entry.resetAt <= now) {
        this.buckets.delete(key);
      }
    }
  }
}

const IP_TOKEN_REGEX = /^[a-fA-F0-9:.]{2,45}$/;

function parseValidIp(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return IP_TOKEN_REGEX.test(trimmed) ? trimmed : null;
}

/**
 * Extracts the client IP from request headers in order of proxy trust:
 * 1. `x-vercel-forwarded-for`: set by Vercel's edge, overwriting spoofed client values.
 * 2. `x-real-ip`: single client IP injected by a trusted reverse proxy (e.g., nginx/Vercel).
 * 3. `x-forwarded-for`: fallback chain. Uses the **rightmost** valid IP entry because
 *    trusted reverse proxies append the peer IP on the right, preventing a client from
 *    spoofing the leftmost value. Only rely on this when deployed behind a single trusted proxy.
 */
export function getClientIp(requestHeaders: Headers): string {
  const vercelForwarded = requestHeaders.get('x-vercel-forwarded-for');
  if (vercelForwarded) {
    const firstValid = parseValidIp(vercelForwarded.split(',')[0]);
    if (firstValid) return firstValid;
  }

  const realIp = parseValidIp(requestHeaders.get('x-real-ip') ?? undefined);
  if (realIp) return realIp;

  const forwardedFor = requestHeaders.get('x-forwarded-for');
  if (forwardedFor) {
    const parts = forwardedFor.split(',');
    for (let i = parts.length - 1; i >= 0; i -= 1) {
      const candidate = parseValidIp(parts[i]);
      if (candidate) return candidate;
    }
  }

  return 'unknown';
}

export const contactRateLimiter: RateLimiter = new InMemoryRateLimiter({
  maxRequests: SECURITY_CONFIG.CONTACT_RATE_LIMIT_MAX,
  windowMs: SECURITY_CONFIG.RATE_LIMIT_WINDOW_MS,
});

export const testimonialRateLimiter: RateLimiter = new InMemoryRateLimiter({
  maxRequests: SECURITY_CONFIG.TESTIMONIAL_RATE_LIMIT_MAX,
  windowMs: SECURITY_CONFIG.RATE_LIMIT_WINDOW_MS,
});
