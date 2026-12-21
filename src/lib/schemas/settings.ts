import { z } from 'zod';
import { localizedTextSchema, safeHttpsUrlSchema } from './common';

export const socialIconKeySchema = z.enum(['github', 'linkedin', 'x', 'whatsapp']);

export const socialLinkItemSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: safeHttpsUrlSchema,
  icon: socialIconKeySchema,
});

export const availabilityInfoSchema = z.object({
  isAvailable: z.boolean(),
  label: localizedTextSchema,
});

export const fullSiteSettingsSchema = z.object({
  id: z.string().trim().min(1).max(100),
  brandName: localizedTextSchema,
  fullName: localizedTextSchema,
  headline: localizedTextSchema,
  availabilityStatus: localizedTextSchema,
  availability: availabilityInfoSchema,
  location: localizedTextSchema,
  email: z.string().trim().email().max(254),
  contactEmail: z.string().trim().email().max(254),
  socialLinks: z.object({
    github: safeHttpsUrlSchema,
    linkedin: safeHttpsUrlSchema,
    x: safeHttpsUrlSchema,
  }),
  socials: z.array(socialLinkItemSchema).max(10),
  cvUrl: safeHttpsUrlSchema.optional(),
  defaultAccentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Expected 6-digit hex color'),
  updatedAt: z.string().datetime(),
});

export type SiteSettingsSchemaOutput = z.infer<typeof fullSiteSettingsSchema>;

export function validateSiteSettings(input: unknown): SiteSettingsSchemaOutput {
  const result = fullSiteSettingsSchema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'settings'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid site settings data: ${details}`);
  }
  return result.data;
}
