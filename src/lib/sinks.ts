import type { Locale, Testimonial } from '@/types';

export interface ContactMessageRecord {
  name: string;
  email: string;
  subject: string;
  message: string;
  locale: Locale;
}

export interface MessageSinkResult {
  accepted: boolean;
}

/**
 * Delivery boundary for contact messages.
 * Swap `NoOpMessageSink` with a Resend email adapter or Supabase `messages` table adapter
 * without changing route handlers or validation logic.
 */
export interface MessageSink {
  accept(record: ContactMessageRecord): Promise<MessageSinkResult>;
}

/**
 * Safe development/pre-backend sink that accepts messages in memory without logging PII.
 * TODO: Replace with Resend or Supabase adapter when credentials are provisioned.
 */
export class NoOpMessageSink implements MessageSink {
  private readonly acceptedMeta: Array<{
    locale: Locale;
    messageLength: number;
    hasSubject: boolean;
  }> = [];
  private readonly maxMeta = 200;

  async accept(record: ContactMessageRecord): Promise<MessageSinkResult> {
    this.acceptedMeta.push({
      locale: record.locale,
      messageLength: record.message.length,
      hasSubject: record.subject.length > 0,
    });
    if (this.acceptedMeta.length > this.maxMeta) {
      this.acceptedMeta.shift();
    }
    return { accepted: true };
  }
}

export interface PendingTestimonialRecord {
  name: string;
  role: string;
  company: string;
  message: string;
  rating?: number;
  locale: Locale;
}

export interface TestimonialStoreResult {
  id: string;
  status: 'pending';
}

/**
 * Persistence boundary for user-submitted testimonials.
 * Implementations MUST enforce `status: 'pending'` regardless of caller input.
 * TODO: Replace with Supabase `testimonials` insert adapter in Phase 5.
 */
export interface TestimonialStore {
  savePending(record: PendingTestimonialRecord): Promise<TestimonialStoreResult>;
}

/**
 * Bounded in-memory adapter for pending testimonials awaiting moderation.
 * Never logs raw quote text or submitter identity.
 */
export class InMemoryTestimonialStore implements TestimonialStore {
  private readonly items: Testimonial[] = [];
  private readonly maxItems = 200;

  async savePending(record: PendingTestimonialRecord): Promise<TestimonialStoreResult> {
    const id = `test-pending-${crypto.randomUUID()}`;
    const entry: Testimonial = {
      id,
      name: record.name,
      role: { en: record.role || 'Client', ar: record.role || 'عميل' },
      ...(record.company ? { company: record.company } : {}),
      message: { en: record.message, ar: record.message },
      ...(record.rating !== undefined ? { rating: record.rating } : {}),
      status: 'pending',
      createdAt: new Date().toISOString(),
      order: 1000,
    };

    this.items.push(entry);
    if (this.items.length > this.maxItems) {
      this.items.shift();
    }

    return { id, status: 'pending' };
  }

  /** Read-only snapshot useful for tests; never exposed by public API routes. */
  getPendingCount(): number {
    return this.items.length;
  }
}

export const defaultMessageSink: MessageSink = new NoOpMessageSink();
export const defaultTestimonialStore: TestimonialStore = new InMemoryTestimonialStore();
