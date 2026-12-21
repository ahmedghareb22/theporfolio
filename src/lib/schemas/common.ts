import { z } from 'zod';
import { LOCALES } from '@/lib/constants';
import { isSafeExternalUrl, isSafeHttpsUrl } from '@/lib/sanitize';

export const localeSchema = z.enum(LOCALES);

export const localizedTextSchema = z.object({
  en: z.string().trim().min(1).max(10_000),
  ar: z.string().trim().min(1).max(10_000),
});

export const localizedStringListSchema = z.object({
  en: z.array(z.string().trim().min(1).max(300)).min(1).max(30),
  ar: z.array(z.string().trim().min(1).max(300)).min(1).max(30),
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

export const safeHttpsUrlSchema = z
  .string()
  .trim()
  .url()
  .refine(isSafeHttpsUrl, 'Only https:// URLs without credentials are allowed');

/**
 * Optional honeypot field. Bots often auto-fill fields named `website`.
 */
export const honeypotSchema = z.string().max(200).optional().default('');
