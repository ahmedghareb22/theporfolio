import { z } from 'zod';
import { localizedTextSchema, safeExternalUrlSchema, slugSchema } from './common';

export { projectInputSchema } from './project';

export const postInputSchema = z.object({
  slug: slugSchema,
  title: localizedTextSchema,
  excerpt: localizedTextSchema,
  content: localizedTextSchema,
  category: localizedTextSchema,
  tags: z.array(z.string().trim().min(1).max(40)).min(1).max(12),
  readingTimeMinutes: z.number().int().min(1).max(120),
  published: z.boolean(),
});

export const testimonialModerationSchema = z.object({
  id: z.string().trim().min(1).max(100),
  status: z.enum(['pending', 'approved']),
});

export const siteSettingsSchema = z.object({
  brandName: localizedTextSchema,
  fullName: localizedTextSchema,
  headline: localizedTextSchema,
  availabilityStatus: localizedTextSchema,
  location: localizedTextSchema,
  email: z.string().trim().email().max(254),
  socialLinks: z.object({
    github: safeExternalUrlSchema,
    linkedin: safeExternalUrlSchema,
    x: safeExternalUrlSchema,
  }),
  defaultAccentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Expected 6-digit hex color'),
});
