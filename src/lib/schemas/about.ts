import { z } from 'zod';
import { localizedTextSchema } from './common';
import { projectImageSchema } from './project';

export const aboutContentSchema = z.object({
  headline: localizedTextSchema,
  paragraphs: z.array(localizedTextSchema).min(1).max(10),
  photo: projectImageSchema,
  extraSkills: z.array(z.string().trim().min(1).max(60)).max(50),
  currentlyFocus: localizedTextSchema.optional(),
});

export type AboutContentSchemaOutput = z.infer<typeof aboutContentSchema>;

export function validateAboutContent(input: unknown): AboutContentSchemaOutput {
  const result = aboutContentSchema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'about'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid about content data: ${details}`);
  }
  return result.data;
}
