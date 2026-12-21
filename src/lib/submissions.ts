import { SECURITY_CONFIG } from '@/lib/constants';
import {
  contactRateLimiter,
  getClientIp,
  testimonialRateLimiter,
  type RateLimiter,
  type RateLimitResult,
} from '@/lib/rate-limit';
import { sanitizeEmail, sanitizePlainText } from '@/lib/sanitize';
import { contactSubmissionSchema, testimonialSubmissionSchema } from '@/lib/schemas';
import {
  defaultMessageSink,
  defaultTestimonialStore,
  type MessageSink,
  type TestimonialStore,
} from '@/lib/sinks';

export type SubmissionResult =
  | { ok: true; status: 201 | 200; message: string; rateLimit?: RateLimitResult }
  | { ok: false; status: 400 | 429 | 500; message: string; rateLimit?: RateLimitResult };

export interface SubmissionDeps {
  rateLimiter?: RateLimiter;
  now?: () => number;
}

export function isInvalidSubmissionTiming(startedAt: number, now: number): boolean {
  const elapsed = now - startedAt;
  return (
    elapsed < SECURITY_CONFIG.MIN_FORM_FILL_MS ||
    startedAt > now + SECURITY_CONFIG.MAX_CLOCK_SKEW_MS
  );
}

export async function processContactSubmission(
  payload: unknown,
  requestHeaders: Headers,
  deps: SubmissionDeps & { sink?: MessageSink } = {}
): Promise<SubmissionResult> {
  try {
    const limiter = deps.rateLimiter ?? contactRateLimiter;
    const sink = deps.sink ?? defaultMessageSink;
    const now = (deps.now ?? Date.now)();
    const rateLimit = await limiter.check(`contact:${getClientIp(requestHeaders)}`);
    if (!rateLimit.allowed) {
      return { ok: false, status: 429, message: 'Too many requests. Please try again later.', rateLimit };
    }

    const parsed = contactSubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, status: 400, message: 'Invalid submission details. Please review your entries.', rateLimit };
    }
    if (parsed.data.website.trim().length > 0) {
      return { ok: true, status: 200, message: 'Message received.', rateLimit };
    }
    if (isInvalidSubmissionTiming(parsed.data.startedAt, now)) {
      return { ok: false, status: 400, message: 'Submission could not be verified. Please try again.', rateLimit };
    }

    const sinkResult = await sink.accept({
      name: sanitizePlainText(parsed.data.name),
      email: sanitizeEmail(parsed.data.email),
      subject: sanitizePlainText(parsed.data.subject),
      message: sanitizePlainText(parsed.data.message),
      locale: parsed.data.locale,
    });
    if (!sinkResult.accepted) {
      return { ok: false, status: 500, message: 'Unable to deliver your message right now.', rateLimit };
    }
    return { ok: true, status: 201, message: 'Message received.', rateLimit };
  } catch {
    console.error('[contact] submission processing failed');
    return { ok: false, status: 500, message: 'Unable to process your request right now.' };
  }
}

export async function processTestimonialSubmission(
  payload: unknown,
  requestHeaders: Headers,
  deps: SubmissionDeps & { store?: TestimonialStore } = {}
): Promise<SubmissionResult> {
  try {
    const limiter = deps.rateLimiter ?? testimonialRateLimiter;
    const store = deps.store ?? defaultTestimonialStore;
    const now = (deps.now ?? Date.now)();
    const rateLimit = await limiter.check(`testimonial:${getClientIp(requestHeaders)}`);
    if (!rateLimit.allowed) {
      return { ok: false, status: 429, message: 'Too many requests. Please try again later.', rateLimit };
    }

    const parsed = testimonialSubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, status: 400, message: 'Invalid testimonial details. Please review your entries.', rateLimit };
    }
    if (parsed.data.website.trim().length > 0) {
      return { ok: true, status: 200, message: 'Testimonial received for review.', rateLimit };
    }
    if (isInvalidSubmissionTiming(parsed.data.startedAt, now)) {
      return { ok: false, status: 400, message: 'Submission could not be verified. Please try again.', rateLimit };
    }

    await store.savePending({
      name: sanitizePlainText(parsed.data.name),
      role: sanitizePlainText(parsed.data.role),
      company: sanitizePlainText(parsed.data.company),
      message: sanitizePlainText(parsed.data.message),
      ...(parsed.data.rating !== undefined ? { rating: parsed.data.rating } : {}),
      locale: parsed.data.locale,
    });
    return { ok: true, status: 201, message: 'Testimonial received for review.', rateLimit };
  } catch {
    console.error('[testimonial] submission processing failed');
    return { ok: false, status: 500, message: 'Unable to process your request right now.' };
  }
}
