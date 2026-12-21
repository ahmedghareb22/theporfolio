import { NextResponse, type NextRequest } from 'next/server';
import { SECURITY_CONFIG } from '@/lib/constants';
import {
  type processContactSubmission,
  type processTestimonialSubmission,
  type SubmissionResult,
} from '@/lib/submissions';

function getExpectedHost(headers: Headers): string | null {
  const forwardedHost = headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = headers.get('host')?.trim();
  const raw = forwardedHost || host;
  return raw ? raw.toLowerCase() : null;
}

/**
 * Verifies same-origin request headers to guard public POST routes from cross-site submits.
 * Rejects cross-site `Sec-Fetch-Site` and mismatched or malformed `Origin` headers.
 */
export function isSameOriginRequest(headers: Headers): boolean {
  const fetchSite = headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (fetchSite === 'cross-site') {
    return false;
  }

  const origin = headers.get('origin')?.trim();
  if (!origin) {
    return true;
  }

  const expectedHost = getExpectedHost(headers);
  if (!expectedHost) {
    return false;
  }

  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.protocol !== 'http:' && parsedOrigin.protocol !== 'https:') {
      return false;
    }
    return parsedOrigin.host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}

export async function handleSubmissionRoute(
  request: NextRequest,
  processor: typeof processContactSubmission | typeof processTestimonialSubmission
): Promise<NextResponse> {
  if (!isSameOriginRequest(request.headers)) {
    return NextResponse.json(
      { ok: false, message: 'Cross-origin requests are not allowed.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return NextResponse.json(
      { ok: false, message: 'Unsupported content type.' },
      { status: 415, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, 'utf8') > SECURITY_CONFIG.MAX_JSON_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, message: 'Request payload is too large.' },
      { status: 413, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Malformed request body.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const result: SubmissionResult = await processor(parsedBody, request.headers);
  const responseHeaders: Record<string, string> = {
    'Cache-Control': 'no-store',
  };

  if (result.rateLimit) {
    responseHeaders['X-RateLimit-Limit'] = String(result.rateLimit.limit);
    responseHeaders['X-RateLimit-Remaining'] = String(result.rateLimit.remaining);
    if (!result.ok && result.status === 429) {
      responseHeaders['Retry-After'] = String(result.rateLimit.retryAfterSeconds);
    }
  }

  return NextResponse.json(
    { ok: result.ok, message: result.message },
    { status: result.status, headers: responseHeaders }
  );
}
