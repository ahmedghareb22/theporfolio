import { z } from 'zod';
import { compareYearMonth } from '@/lib/experience-utils';
import { localizedTextSchema, safeHttpsUrlSchema } from './common';

export const yearMonthSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected ISO year-month format (YYYY-MM)');

export const experienceKindSchema = z.enum([
  'internship',
  'freelance',
  'personal',
  'job',
]);

export const experienceSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
    kind: experienceKindSchema,
    company: z.union([z.string().trim().min(1).max(200), localizedTextSchema]),
    role: localizedTextSchema,
    startDate: yearMonthSchema,
    endDate: yearMonthSchema.nullable(),
    location: localizedTextSchema.optional(),
    summary: localizedTextSchema,
    highlights: z.array(localizedTextSchema).min(1).max(20),
    stack: z.array(z.string().trim().min(1).max(60)).min(1).max(24),
    order: z.number().int().min(0).max(10_000),
    link: safeHttpsUrlSchema.optional(),
  })
  .superRefine((item, ctx) => {
    if (item.endDate !== null && compareYearMonth(item.endDate, item.startDate) < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: `endDate (${item.endDate}) must be on or after startDate (${item.startDate})`,
      });
    }
  });

export const experiencesArraySchema = z
  .array(experienceSchema)
  .superRefine((items, ctx) => {
    const ids = new Set<string>();
    items.forEach((item, index) => {
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'id'],
          message: `Duplicate experience id "${item.id}"`,
        });
      }
      ids.add(item.id);
    });
  });

export type ExperienceSchemaOutput = z.infer<typeof experienceSchema>;

export function validateExperiences(input: unknown): ExperienceSchemaOutput[] {
  const result = experiencesArraySchema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'experience'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid experience data: ${details}`);
  }
  return result.data;
}
