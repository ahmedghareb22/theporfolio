import { z } from 'zod';
import { honeypotSchema, localeSchema } from './common';

export const contactSubmissionSchema = z.object({
  senderName: z.string().trim().min(2).max(120),
  senderEmail: z.string().trim().email().max(254),
  subject: z.string().trim().min(3).max(180),
  body: z.string().trim().min(10).max(4000),
  locale: localeSchema,
  website: honeypotSchema,
});

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>;
