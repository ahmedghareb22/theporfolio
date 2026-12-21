import { z } from 'zod';
import { honeypotSchema, localeSchema, localizedTextSchema } from './common';
import { normalizeFormWhitespace } from './contact';

export const TESTIMONIAL_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  ROLE_MAX: 100,
  COMPANY_MAX: 100,
  MESSAGE_MIN: 20,
  MESSAGE_MAX: 500,
  RATING_MIN: 1,
  RATING_MAX: 5,
} as const;

const URL_IN_TEXT_REGEX =
  /(?:https?:\/\/|www\.|[a-z0-9-]+\.(?:com|net|org|io|dev|app|co|me|ly|xyz|info|biz|gg|ai)(?:\/|\b))/i;
const HTML_TAG_REGEX = /<\/?[a-z][^>]*>/i;

export function containsUrl(value: string): boolean {
  return URL_IN_TEXT_REGEX.test(value);
}

export function containsHtmlTag(value: string): boolean {
  return HTML_TAG_REGEX.test(value);
}

export const testimonialSubmissionSchema = z.object({
  name: z
    .string()
    .transform(normalizeFormWhitespace)
    .pipe(z.string().min(TESTIMONIAL_LIMITS.NAME_MIN).max(TESTIMONIAL_LIMITS.NAME_MAX)),
  role: z
    .string()
    .transform(normalizeFormWhitespace)
    .pipe(z.string().max(TESTIMONIAL_LIMITS.ROLE_MAX))
    .optional()
    .default(''),
  company: z
    .string()
    .transform(normalizeFormWhitespace)
    .pipe(z.string().max(TESTIMONIAL_LIMITS.COMPANY_MAX))
    .optional()
    .default(''),
  message: z
    .string()
    .transform(normalizeFormWhitespace)
    .pipe(
      z
        .string()
        .min(TESTIMONIAL_LIMITS.MESSAGE_MIN)
        .max(TESTIMONIAL_LIMITS.MESSAGE_MAX)
        .refine((val) => !containsUrl(val), 'Links are not allowed in testimonials')
        .refine((val) => !containsHtmlTag(val), 'HTML tags are not allowed in testimonials')
    ),
  rating: z
    .number()
    .int()
    .min(TESTIMONIAL_LIMITS.RATING_MIN)
    .max(TESTIMONIAL_LIMITS.RATING_MAX)
    .optional(),
  locale: localeSchema,
  website: honeypotSchema,
  startedAt: z.number().finite().int().positive(),
});

export type TestimonialSubmissionInput = z.infer<typeof testimonialSubmissionSchema>;

export const testimonialRecordSchema = z.object({
  id: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(120),
  role: localizedTextSchema,
  company: z.string().trim().min(1).max(120).optional(),
  message: localizedTextSchema,
  rating: z
    .number()
    .int()
    .min(TESTIMONIAL_LIMITS.RATING_MIN)
    .max(TESTIMONIAL_LIMITS.RATING_MAX)
    .optional(),
  status: z.enum(['pending', 'approved']),
  createdAt: z.string().datetime(),
  order: z.number().int().min(0).max(10_000),
});

export const testimonialsArraySchema = z
  .array(testimonialRecordSchema)
  .superRefine((items, ctx) => {
    const ids = new Set<string>();
    items.forEach((item, index) => {
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'id'],
          message: `Duplicate testimonial id "${item.id}"`,
        });
      }
      ids.add(item.id);
    });
  });

export type TestimonialRecordOutput = z.infer<typeof testimonialRecordSchema>;

export function validateTestimonials(input: unknown): TestimonialRecordOutput[] {
  const result = testimonialsArraySchema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'testimonials'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid testimonial data: ${details}`);
  }
  return result.data;
}
