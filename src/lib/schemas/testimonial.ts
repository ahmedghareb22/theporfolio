import { z } from 'zod';
import { honeypotSchema, localeSchema, slugSchema } from './common';

export const testimonialSubmissionSchema = z.object({
  authorName: z.string().trim().min(2).max(120),
  authorRole: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(120),
  quote: z.string().trim().min(15).max(1200),
  projectRef: slugSchema.optional(),
  locale: localeSchema,
  website: honeypotSchema,
});

export type TestimonialSubmissionInput = z.infer<typeof testimonialSubmissionSchema>;
