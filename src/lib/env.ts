import { z } from 'zod';
import { SITE_METADATA_DEFAULTS } from '@/lib/constants';

const optionalUrlSchema = z
  .string()
  .trim()
  .transform((val) => (val === '' ? undefined : val))
  .pipe(z.string().url().optional());

const optionalNonEmptyStringSchema = z
  .string()
  .trim()
  .transform((val) => (val === '' ? undefined : val))
  .optional();

/**
 * Client-safe public environment variables (strictly NEXT_PUBLIC_* only).
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: optionalUrlSchema,
  NEXT_PUBLIC_SUPABASE_URL: optionalUrlSchema,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalNonEmptyStringSchema,
});

/**
 * Server-only environment variables.
 * SECURITY: Never prefix service-role keys or session secrets with NEXT_PUBLIC_
 * and never import getServerEnv() into any client component.
 */
const serverEnvSchema = publicEnvSchema.extend({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  VERCEL_URL: optionalNonEmptyStringSchema,
  APP_URL: optionalUrlSchema,
  GEMINI_API_KEY: optionalNonEmptyStringSchema,
  SUPABASE_SERVICE_ROLE_KEY: optionalNonEmptyStringSchema,
  ADMIN_SESSION_SECRET: optionalNonEmptyStringSchema,
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function formatEnvIssues(issues: z.ZodIssue[]): string {
  return issues
    .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('; ');
}

/**
 * Validates and returns public NEXT_PUBLIC_* environment variables.
 * Fails fast if any configured variable is malformed.
 */
export function getPublicEnv(): PublicEnv {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });

  if (!parsed.success) {
    throw new Error(
      `Invalid public environment variables: ${formatEnvIssues(parsed.error.issues)}`
    );
  }

  return parsed.data;
}

/**
 * Validates and returns server-only environment variables.
 * Throws immediately if invoked in a browser context.
 */
export function getServerEnv(): ServerEnv {
  if (typeof window !== 'undefined') {
    throw new Error(
      'getServerEnv() must never be called on the client. Use getPublicEnv() for NEXT_PUBLIC_* values.'
    );
  }

  const parsed = serverEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NODE_ENV: process.env.NODE_ENV,
    VERCEL_URL: process.env.VERCEL_URL,
    APP_URL: process.env.APP_URL,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
  });

  if (!parsed.success) {
    throw new Error(
      `Invalid server environment variables: ${formatEnvIssues(parsed.error.issues)}`
    );
  }

  return parsed.data;
}

/**
 * Resolves the canonical public origin without hardcoded production domains.
 */
export function resolveCanonicalBaseUrl(): string {
  const publicEnv = getPublicEnv();
  if (publicEnv.NEXT_PUBLIC_SITE_URL) {
    return publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  }

  if (typeof window === 'undefined') {
    const serverEnv = getServerEnv();
    const fallback =
      (serverEnv.VERCEL_URL ? `https://${serverEnv.VERCEL_URL}` : undefined) ??
      serverEnv.APP_URL ??
      SITE_METADATA_DEFAULTS.FALLBACK_URL;

    return fallback.replace(/\/+$/, '');
  }

  return SITE_METADATA_DEFAULTS.FALLBACK_URL;
}
