import { z } from 'zod';
import {
  localizedStringListSchema,
  localizedTextSchema,
  safeHttpsUrlSchema,
  slugSchema,
} from './common';

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Expected 6-digit hex color');

export const projectPatternSchema = z.enum(['grid', 'dots', 'waves', 'lines']);

export const particleIconSchema = z.enum([
  'dog',
  'book',
  'dumbbell',
  'growth',
  'generic',
]);

export const projectImageSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('placeholder'),
    seed: z.string().trim().min(1).max(120),
    from: hexColorSchema,
    to: hexColorSchema,
    pattern: projectPatternSchema,
  }),
  z.object({
    kind: z.literal('remote'),
    src: safeHttpsUrlSchema,
    alt: localizedTextSchema,
    width: z.number().int().positive().max(10_000),
    height: z.number().int().positive().max(10_000),
  }),
]);

export const projectGithubSchema = z.object({
  owner: z.string().trim().min(1).max(100),
  repo: z.string().trim().min(1).max(100),
  lastSyncedAt: z.string().datetime().optional(),
});

export const projectSchema = z.object({
  id: z.string().trim().min(1).max(100),
  slug: slugSchema,
  title: localizedTextSchema,
  category: localizedTextSchema,
  year: z.number().int().min(2000).max(2100),
  role: localizedTextSchema,
  summary: localizedTextSchema,
  problem: localizedTextSchema,
  solution: localizedTextSchema,
  features: localizedStringListSchema,
  stack: z.array(z.string().trim().min(1).max(60)).min(1).max(20),
  liveUrl: safeHttpsUrlSchema.optional(),
  repoUrl: safeHttpsUrlSchema.optional(),
  cover: projectImageSchema,
  gallery: z.array(projectImageSchema).max(24),
  featured: z.boolean(),
  order: z.number().int().min(0).max(10_000),
  particleIcon: particleIconSchema.default('generic'),
  github: projectGithubSchema.optional(),
  updatedAt: z.string().datetime().optional(),
});

export const projectInputSchema = projectSchema.omit({ id: true, updatedAt: true });

export const projectsArraySchema = z
  .array(projectSchema)
  .superRefine((items, ctx) => {
    const ids = new Set<string>();
    const slugs = new Set<string>();
    items.forEach((item, index) => {
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'id'],
          message: `Duplicate project id "${item.id}"`,
        });
      }
      ids.add(item.id);
      if (slugs.has(item.slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'slug'],
          message: `Duplicate project slug "${item.slug}"`,
        });
      }
      slugs.add(item.slug);
    });
  });

export type ProjectSchemaOutput = z.infer<typeof projectSchema>;

export function validateProjects(input: unknown): ProjectSchemaOutput[] {
  const result = projectsArraySchema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'projects'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid project data: ${details}`);
  }
  return result.data;
}
