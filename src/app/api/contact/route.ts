import { handleSubmissionRoute } from '@/lib/api/submission-route';
import { processContactSubmission } from '@/lib/submissions';
import type { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  return handleSubmissionRoute(request, processContactSubmission);
}
