import { createRssResponse } from '@/lib/rss';

export async function GET(): Promise<Response> {
  return createRssResponse('ar');
}
