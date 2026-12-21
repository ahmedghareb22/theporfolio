import { z } from 'zod';
import { localizedTextSchema, slugSchema } from './common';
import { projectImageSchema } from './project';

const ISO_DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isoDateSchema = z
  .string()
  .trim()
  .refine((val) => {
    if (!ISO_DATE_ONLY_RE.test(val) && Number.isNaN(Date.parse(val))) {
      return false;
    }
    const parsed = new Date(val);
    return !Number.isNaN(parsed.getTime());
  }, 'Expected valid ISO date string');

export const postRecordSchema = z.object({
  id: z.string().trim().min(1).max(100),
  slug: slugSchema,
  title: localizedTextSchema,
  excerpt: localizedTextSchema,
  body: localizedTextSchema,
  tags: z.array(z.string().trim().min(1).max(40)).min(1).max(12),
  publishedAt: isoDateSchema,
  updatedAt: isoDateSchema.optional(),
  status: z.enum(['draft', 'published']),
  cover: projectImageSchema,
});

export const postsArraySchema = z
  .array(postRecordSchema)
  .superRefine((items, ctx) => {
    const ids = new Set<string>();
    const slugs = new Set<string>();
    items.forEach((item, index) => {
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'id'],
          message: `Duplicate post id "${item.id}"`,
        });
      }
      ids.add(item.id);
      if (slugs.has(item.slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'slug'],
          message: `Duplicate post slug "${item.slug}"`,
        });
      }
      slugs.add(item.slug);
    });
  });

export type PostRecordSchemaOutput = z.infer<typeof postRecordSchema>;

export function validatePosts(input: unknown): PostRecordSchemaOutput[] {
  const result = postsArraySchema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'posts'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid post data: ${details}`);
  }
  return result.data;
}
