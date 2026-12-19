import { handleSubmissionRoute } from '@/lib/api/submission-route';
import { processTestimonialSubmission } from '@/lib/submissions';
import type { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  return handleSubmissionRoute(request, processTestimonialSubmission);
}
