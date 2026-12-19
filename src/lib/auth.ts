import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { routing, type AppLocale } from '@/i18n/routing';
import { ROUTES, SECURITY_CONFIG } from '@/lib/constants';

export const NOINDEX_HEADERS: Record<string, string> = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'no-store, max-age=0',
};

/**
 * Checks whether a path targets the protected /admin workspace (with or without locale prefix).
 */
export function isAdminPath(pathname: string): boolean {
  if (pathname === ROUTES.ADMIN || pathname.startsWith(`${ROUTES.ADMIN}/`)) {
    return true;
  }

  return routing.locales.some(
    (locale) =>
      pathname === `/${locale}${ROUTES.ADMIN}` ||
      pathname.startsWith(`/${locale}${ROUTES.ADMIN}/`)
  );
}

/**
 * Extracts the locale prefix from a path, falling back to the default locale.
 */
export function extractLocaleFromPath(pathname: string): AppLocale {
  const segment = pathname.split('/')[1];
  const matched = routing.locales.find((locale) => locale === segment);
  return matched ?? routing.defaultLocale;
}

/**
 * Middleware-level deny-by-default admin session verification.
 * Phase 2: Replace with Supabase SSR (`createServerClient` + `supabase.auth.getUser()`
 * and explicit admin role / email allowlist verification).
 */
export function isAdminAuthorized(request: NextRequest): boolean {
  const sessionCookie = request.cookies.get(
    SECURITY_CONFIG.ADMIN_SESSION_COOKIE
  )?.value;

  if (!sessionCookie) {
    return false;
  }

  // Deny by default until Phase 2 Supabase Auth session validation is wired.
  return false;
}

/**
 * Server-component defense-in-depth check matching middleware auth.
 */
export async function hasServerAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SECURITY_CONFIG.ADMIN_SESSION_COOKIE)?.value;

  if (!sessionCookie) {
    return false;
  }

  // Deny by default until Phase 2 Supabase Auth is connected.
  return false;
}

export function createUnauthorizedAdminResponse(
  request: NextRequest,
  locale: AppLocale
): NextResponse {
  const redirectUrl = new URL(`/${locale}`, request.url);
  return NextResponse.redirect(redirectUrl, {
    status: 307,
    headers: NOINDEX_HEADERS,
  });
}
