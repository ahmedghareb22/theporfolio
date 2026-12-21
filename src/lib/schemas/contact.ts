import { z } from 'zod';
import { honeypotSchema, localeSchema } from './common';

export const CONTACT_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MAX: 254,
  SUBJECT_MAX: 180,
  MESSAGE_MIN: 20,
  MESSAGE_MAX: 2000,
} as const;

/** Collapses repeated horizontal whitespace and trims edges before length checks. */
export function normalizeFormWhitespace(value: string): string {
  return value.replace(/\r\n?/g, '\n').replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

export const contactSubmissionSchema = z.object({
  name: z
    .string()
    .transform(normalizeFormWhitespace)
    .pipe(z.string().min(CONTACT_LIMITS.NAME_MIN).max(CONTACT_LIMITS.NAME_MAX)),
  email: z.string().trim().email().max(CONTACT_LIMITS.EMAIL_MAX),
  subject: z
    .string()
    .transform(normalizeFormWhitespace)
    .pipe(z.string().max(CONTACT_LIMITS.SUBJECT_MAX))
    .optional()
    .default(''),
  message: z
    .string()
    .transform(normalizeFormWhitespace)
    .pipe(z.string().min(CONTACT_LIMITS.MESSAGE_MIN).max(CONTACT_LIMITS.MESSAGE_MAX)),
  locale: localeSchema,
  website: honeypotSchema,
  startedAt: z.number().finite().int().positive(),
});

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>;
