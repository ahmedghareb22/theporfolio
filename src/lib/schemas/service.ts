import { z } from 'zod';
import { localizedTextSchema } from './common';

export const serviceSchema = z.object({
  id: z.string().trim().min(1).max(100),
  title: localizedTextSchema,
  summary: localizedTextSchema,
  deliverables: z.array(localizedTextSchema).min(1).max(12),
  stack: z.array(z.string().trim().min(1).max(60)).min(1).max(16),
  order: z.number().int().min(0).max(10_000),
});

export const servicesArraySchema = z
  .array(serviceSchema)
  .superRefine((items, ctx) => {
    const ids = new Set<string>();
    items.forEach((item, index) => {
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'id'],
          message: `Duplicate service id "${item.id}"`,
        });
      }
      ids.add(item.id);
    });
  });

export type ServiceSchemaOutput = z.infer<typeof serviceSchema>;

export function validateServices(input: unknown): ServiceSchemaOutput[] {
  const result = servicesArraySchema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'services'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid service data: ${details}`);
  }
  return result.data;
}
