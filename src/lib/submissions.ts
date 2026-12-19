import { submitContactMessage, submitTestimonial } from '@/lib/data';
import {
  contactRateLimiter,
  getClientIp,
  testimonialRateLimiter,
  type RateLimitResult,
} from '@/lib/rate-limit';
import { sanitizeEmail, sanitizePlainText } from '@/lib/sanitize';
import { contactSubmissionSchema, testimonialSubmissionSchema } from '@/lib/schemas';

export type SubmissionResult =
  | {
      ok: true;
      status: 201 | 200;
      message: string;
      rateLimit?: RateLimitResult;
    }
  | {
      ok: false;
      status: 400 | 429 | 500;
      message: string;
      rateLimit?: RateLimitResult;
    };

export async function processContactSubmission(
  payload: unknown,
  requestHeaders: Headers
): Promise<SubmissionResult> {
  try {
    const clientIp = getClientIp(requestHeaders);
    const rateLimit = await contactRateLimiter.check(`contact:${clientIp}`);

    if (!rateLimit.allowed) {
      return {
        ok: false,
        status: 429,
        message: 'Too many requests. Please try again shortly.',
        rateLimit,
      };
    }

    const parsed = contactSubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        status: 400,
        message: 'Invalid submission details. Please review your entries.',
        rateLimit,
      };
    }

    // Honeypot triggered: accept silently without storing.
    if (parsed.data.website.trim().length > 0) {
      return {
        ok: true,
        status: 200,
        message: 'Message received.',
        rateLimit,
      };
    }

    await submitContactMessage({
      senderName: sanitizePlainText(parsed.data.senderName),
      senderEmail: sanitizeEmail(parsed.data.senderEmail),
      subject: sanitizePlainText(parsed.data.subject),
      body: sanitizePlainText(parsed.data.body),
      locale: parsed.data.locale,
    });

    return {
      ok: true,
      status: 201,
      message: 'Message received.',
      rateLimit,
    };
  } catch (error) {
    console.error('Contact submission processing failed:', error);
    return {
      ok: false,
      status: 500,
      message: 'Unable to process your request right now.',
    };
  }
}

export async function processTestimonialSubmission(
  payload: unknown,
  requestHeaders: Headers
): Promise<SubmissionResult> {
  try {
    const clientIp = getClientIp(requestHeaders);
    const rateLimit = await testimonialRateLimiter.check(`testimonial:${clientIp}`);

    if (!rateLimit.allowed) {
      return {
        ok: false,
        status: 429,
        message: 'Too many requests. Please try again shortly.',
        rateLimit,
      };
    }

    const parsed = testimonialSubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        status: 400,
        message: 'Invalid testimonial details. Please review your entries.',
        rateLimit,
      };
    }

    // Honeypot triggered: accept silently without storing.
    if (parsed.data.website.trim().length > 0) {
      return {
        ok: true,
        status: 200,
        message: 'Testimonial received for review.',
        rateLimit,
      };
    }

    await submitTestimonial({
      authorName: sanitizePlainText(parsed.data.authorName),
      authorRole: sanitizePlainText(parsed.data.authorRole),
      company: sanitizePlainText(parsed.data.company),
      quote: sanitizePlainText(parsed.data.quote),
      projectRef: parsed.data.projectRef
        ? sanitizePlainText(parsed.data.projectRef)
        : undefined,
      locale: parsed.data.locale,
    });

    return {
      ok: true,
      status: 201,
      message: 'Testimonial received for review.',
      rateLimit,
    };
  } catch (error) {
    console.error('Testimonial submission processing failed:', error);
    return {
      ok: false,
      status: 500,
      message: 'Unable to process your request right now.',
    };
  }
}
