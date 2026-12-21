'use client';

import { Send } from 'lucide-react';
import { useId } from 'react';
import { CONTACT_LIMITS } from '@/lib/schemas/contact';
import { cn } from '@/lib/utils';
import { useContactForm } from './useContactForm';
import type { Locale } from '@/types';

export interface ContactFormLabels {
  nameLabel: string;
  emailLabel: string;
  subjectLabel: string;
  messageLabel: string;
  charCount: string;
  submit: string;
  submitting: string;
  success: string;
  errorGeneric: string;
  rateLimited: string;
  errors: {
    nameRequired: string;
    emailInvalid: string;
    subjectMax: string;
    messageLength: string;
  };
}

interface ContactFormProps {
  locale: Locale;
  labels: ContactFormLabels;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]';

export function ContactForm({ locale, labels }: ContactFormProps) {
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const form = useContactForm(locale, labels);

  return (
    <form
      onSubmit={form.handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 p-6 sm:p-8"
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${baseId}-website`}>Website</label>
        <input
          id={`${baseId}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) => form.setWebsite(event.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${baseId}-name`} className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            {labels.nameLabel}
          </label>
          <input
            id={`${baseId}-name`}
            type="text"
            autoComplete="name"
            required
            value={form.name}
            onChange={(event) => form.setName(event.target.value)}
            aria-invalid={Boolean(form.errors.name)}
            aria-describedby={form.errors.name ? `${baseId}-name-err` : undefined}
            className={INPUT_CLASS}
          />
          {form.errors.name && (
            <p id={`${baseId}-name-err`} className="mt-1.5 text-xs text-red-500">
              {form.errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${baseId}-email`} className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            {labels.emailLabel}
          </label>
          <input
            id={`${baseId}-email`}
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(event) => form.setEmail(event.target.value)}
            aria-invalid={Boolean(form.errors.email)}
            aria-describedby={form.errors.email ? `${baseId}-email-err` : undefined}
            className={INPUT_CLASS}
          />
          {form.errors.email && (
            <p id={`${baseId}-email-err`} className="mt-1.5 text-xs text-red-500">
              {form.errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor={`${baseId}-subject`} className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          {labels.subjectLabel}
        </label>
        <input
          id={`${baseId}-subject`}
          type="text"
          value={form.subject}
          onChange={(event) => form.setSubject(event.target.value)}
          aria-invalid={Boolean(form.errors.subject)}
          aria-describedby={form.errors.subject ? `${baseId}-subject-err` : undefined}
          className={INPUT_CLASS}
        />
        {form.errors.subject && (
          <p id={`${baseId}-subject-err`} className="mt-1.5 text-xs text-red-500">
            {form.errors.subject}
          </p>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label htmlFor={`${baseId}-message`} className="text-sm font-medium text-[var(--text-primary)]">
            {labels.messageLabel}
          </label>
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            {labels.charCount
              .replace('{count}', String(form.message.length))
              .replace('{max}', String(CONTACT_LIMITS.MESSAGE_MAX))}
          </span>
        </div>
        <textarea
          id={`${baseId}-message`}
          rows={5}
          required
          maxLength={CONTACT_LIMITS.MESSAGE_MAX}
          value={form.message}
          onChange={(event) => form.setMessage(event.target.value)}
          aria-invalid={Boolean(form.errors.message)}
          aria-describedby={form.errors.message ? `${baseId}-message-err` : undefined}
          className={cn(INPUT_CLASS, 'resize-y')}
        />
        {form.errors.message && (
          <p id={`${baseId}-message-err`} className="mt-1.5 text-xs text-red-500">
            {form.errors.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={form.status === 'submitting'}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
        >
          <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
          <span>{form.status === 'submitting' ? labels.submitting : labels.submit}</span>
        </button>

        <p
          aria-live="polite"
          aria-atomic="true"
          className={cn(
            'text-sm',
            form.status === 'success' ? 'text-[var(--accent-text)]' : 'text-red-500'
          )}
        >
          {form.feedback}
        </p>
      </div>
    </form>
  );
}
