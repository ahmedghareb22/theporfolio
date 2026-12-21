'use client';

import { useState } from 'react';
import {
  containsHtmlTag,
  containsUrl,
  testimonialSubmissionSchema,
} from '@/lib/schemas/testimonial';
import type { TestimonialFormLabels } from './TestimonialForm';
import type { Locale } from '@/types';

export type TestimonialFieldErrors = Partial<
  Record<'name' | 'role' | 'company' | 'message', string>
>;

export function useTestimonialForm(locale: Locale, labels: TestimonialFormLabels) {
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState<number | undefined>(undefined);
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<TestimonialFieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>(
    'idle'
  );
  const [feedback, setFeedback] = useState('');

  const resetTimer = () => setStartedAt(Date.now());

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const parsed = testimonialSubmissionSchema.safeParse({
      name,
      role,
      company,
      message,
      rating,
      locale,
      website,
      startedAt,
    });

    if (!parsed.success) {
      const nextErrors: TestimonialFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'name') nextErrors.name = labels.errors.nameRequired;
        if (field === 'role') nextErrors.role = labels.errors.roleMax;
        if (field === 'company') nextErrors.company = labels.errors.companyMax;
        if (field === 'message') {
          nextErrors.message =
            containsUrl(message) || containsHtmlTag(message)
              ? labels.errors.messageNoLinks
              : labels.errors.messageLength;
        }
      }
      setErrors(nextErrors);
      setStatus('error');
      setFeedback(labels.errorGeneric);
      return;
    }

    setErrors({});
    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      if (response.status === 429) {
        setStatus('error');
        setFeedback(labels.rateLimited);
        return;
      }

      if (!response.ok) {
        setStatus('error');
        setFeedback(labels.errorGeneric);
        return;
      }

      setStatus('success');
      setFeedback(labels.success);
      setName('');
      setRole('');
      setCompany('');
      setMessage('');
      setRating(undefined);
      setWebsite('');
      setStartedAt(Date.now());
    } catch {
      setStatus('error');
      setFeedback(labels.errorGeneric);
    }
  };

  return {
    name,
    setName,
    role,
    setRole,
    company,
    setCompany,
    message,
    setMessage,
    rating,
    setRating,
    website,
    setWebsite,
    errors,
    status,
    feedback,
    resetTimer,
    handleSubmit,
  };
}
