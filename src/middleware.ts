import { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from '@/i18n/routing';
import {
  NOINDEX_HEADERS,
  createUnauthorizedAdminResponse,
  extractLocaleFromPath,
  isAdminAuthorized,
  isAdminPath,
} from '@/lib/auth';
import { buildContentSecurityPolicy } from '@/lib/security/csp';

const handleI18nRouting = createMiddleware(routing);

function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isAdminPath(pathname)) {
    const locale = extractLocaleFromPath(pathname);
    if (!isAdminAuthorized(request)) {
      return createUnauthorizedAdminResponse(request, locale);
    }
  }

  const nonce = createNonce();
  const isDev = process.env.NODE_ENV === 'development';
  const cspHeader = buildContentSecurityPolicy({ isDev, nonce });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', cspHeader);

  const requestWithNonce = new NextRequest(request, {
    headers: requestHeaders,
  });

  const response = handleI18nRouting(requestWithNonce);
  response.headers.set('Content-Security-Policy', cspHeader);

  if (isAdminPath(pathname)) {
    for (const [key, value] of Object.entries(NOINDEX_HEADERS)) {
      response.headers.set(key, value);
    }
  }

  return response;
}

export const config = {
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};
