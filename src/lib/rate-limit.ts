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

export function getClientIp(requestHeaders: Headers): string {
  const forwardedFor = requestHeaders.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = requestHeaders.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

export const contactRateLimiter: RateLimiter = new InMemoryRateLimiter({
  maxRequests: SECURITY_CONFIG.CONTACT_RATE_LIMIT_MAX,
  windowMs: SECURITY_CONFIG.RATE_LIMIT_WINDOW_MS,
});

export const testimonialRateLimiter: RateLimiter = new InMemoryRateLimiter({
  maxRequests: SECURITY_CONFIG.TESTIMONIAL_RATE_LIMIT_MAX,
  windowMs: SECURITY_CONFIG.RATE_LIMIT_WINDOW_MS,
});
