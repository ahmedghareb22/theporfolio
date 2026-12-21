'use client';

import { useState } from 'react';
import { contactSubmissionSchema } from '@/lib/schemas/contact';
import type { ContactFormLabels } from './ContactForm';
import type { Locale } from '@/types';

export type ContactFieldErrors = Partial<
  Record<'name' | 'email' | 'subject' | 'message', string>
>;

export function useContactForm(locale: Locale, labels: ContactFormLabels) {
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>(
    'idle'
  );
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const parsed = contactSubmissionSchema.safeParse({
      name,
      email,
      subject,
      message,
      locale,
      website,
      startedAt,
    });

    if (!parsed.success) {
      const nextErrors: ContactFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'name') nextErrors.name = labels.errors.nameRequired;
        if (field === 'email') nextErrors.email = labels.errors.emailInvalid;
        if (field === 'subject') nextErrors.subject = labels.errors.subjectMax;
        if (field === 'message') nextErrors.message = labels.errors.messageLength;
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
      const response = await fetch('/api/contact', {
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
      setEmail('');
      setSubject('');
      setMessage('');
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
    email,
    setEmail,
    subject,
    setSubject,
    message,
    setMessage,
    website,
    setWebsite,
    errors,
    status,
    feedback,
    handleSubmit,
  };
}
