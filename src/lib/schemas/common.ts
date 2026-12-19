import { z } from 'zod';
import { LOCALES } from '@/lib/constants';
import { isSafeExternalUrl } from '@/lib/sanitize';

export const localeSchema = z.enum(LOCALES);

export const localizedTextSchema = z.object({
  en: z.string().trim().min(1).max(10_000),
  ar: z.string().trim().min(1).max(10_000),
});

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug format');

export const safeExternalUrlSchema = z
  .string()
  .trim()
  .url()
  .refine(isSafeExternalUrl, 'Unsupported URL protocol');

/**
 * Optional honeypot field. Bots often auto-fill fields named `website`.
 */
export const honeypotSchema = z.string().max(200).optional().default('');
