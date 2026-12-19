'use server';

import { headers } from 'next/headers';
import {
  processContactSubmission,
  processTestimonialSubmission,
} from '@/lib/submissions';

export interface ActionResponse {
  ok: boolean;
  message: string;
}

export async function submitContactAction(payload: unknown): Promise<ActionResponse> {
  const requestHeaders = await headers();
  const result = await processContactSubmission(payload, requestHeaders);
  return {
    ok: result.ok,
    message: result.message,
  };
}

export async function submitTestimonialAction(
  payload: unknown
): Promise<ActionResponse> {
  const requestHeaders = await headers();
  const result = await processTestimonialSubmission(payload, requestHeaders);
  return {
    ok: result.ok,
    message: result.message,
  };
}
