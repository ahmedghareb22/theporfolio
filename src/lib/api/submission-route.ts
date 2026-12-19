import { NextResponse, type NextRequest } from 'next/server';
import { SECURITY_CONFIG } from '@/lib/constants';
import {
  type processContactSubmission,
  type processTestimonialSubmission,
  type SubmissionResult,
} from '@/lib/submissions';

export async function handleSubmissionRoute(
  request: NextRequest,
  processor: typeof processContactSubmission | typeof processTestimonialSubmission
): Promise<NextResponse> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return NextResponse.json(
      { ok: false, message: 'Unsupported content type.' },
      { status: 415, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const rawBody = await request.text();
  if (rawBody.length > SECURITY_CONFIG.MAX_JSON_BODY_BYTES) {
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
