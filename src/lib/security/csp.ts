const DEV_FRAME_ANCESTORS =
  "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com https://*.ai.studio https://*.run.app";

export interface SupabaseImageConfig {
  origin: string | null;
  remotePattern: {
    protocol: 'https';
    hostname: string;
    port: string;
    pathname: string;
  } | null;
}

/**
 * Validates `NEXT_PUBLIC_SUPABASE_URL` and returns its safe https origin and
 * Next.js `images.remotePatterns` entry when configured.
 */
export function resolveSupabaseImageConfig(
  rawUrl: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_URL
): SupabaseImageConfig {
  const raw = rawUrl?.trim();
  if (!raw) return { origin: null, remotePattern: null };

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' || !parsed.hostname) {
      return { origin: null, remotePattern: null };
    }
    return {
      origin: parsed.origin,
      remotePattern: {
        protocol: 'https',
        hostname: parsed.hostname,
        port: parsed.port,
        pathname: '/storage/v1/object/public/**',
      },
    };
  } catch {
    return { origin: null, remotePattern: null };
  }
}

export interface BuildCspOptions {
  isDev: boolean;
  nonce?: string;
  supabaseUrl?: string;
}

/**
 * Single shared CSP builder used by both `next.config.ts` and `src/middleware.ts`
 * so production and per-request nonce policies cannot diverge.
 */
export function buildContentSecurityPolicy({
  isDev,
  nonce,
  supabaseUrl,
}: BuildCspOptions): string {
  const { origin: supabaseOrigin } = resolveSupabaseImageConfig(supabaseUrl);

  const scriptSrc = nonce
    ? isDev
      ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
      : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`
    : isDev
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
      : "script-src 'self' 'unsafe-inline'";

  const imgSrc = `img-src 'self' data: blob:${supabaseOrigin ? ` ${supabaseOrigin}` : ''}`;
  const connectSrc = `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ''}`;
  const frameAncestors = isDev ? DEV_FRAME_ANCESTORS : "frame-ancestors 'none'";

  const directives = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    imgSrc,
    "font-src 'self' data:",
    connectSrc,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    frameAncestors,
    ...(isDev ? [] : ['upgrade-insecure-requests']),
  ];

  return directives.join('; ');
}
