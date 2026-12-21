'use client';

import { ChevronDown, Send } from 'lucide-react';
import { useId, useState } from 'react';
import { TESTIMONIAL_LIMITS } from '@/lib/schemas/testimonial';
import { cn } from '@/lib/utils';
import { RatingInput } from './RatingInput';
import { useTestimonialForm } from './useTestimonialForm';
import type { Locale } from '@/types';

export interface TestimonialFormLabels {
  toggleOpen: string;
  toggleClose: string;
  heading: string;
  description: string;
  nameLabel: string;
  roleLabel: string;
  companyLabel: string;
  messageLabel: string;
  ratingLabel: string;
  ratingClear: string;
  starOption: string;
  charCount: string;
  submit: string;
  submitting: string;
  success: string;
  errorGeneric: string;
  rateLimited: string;
  errors: {
    nameRequired: string;
    roleMax: string;
    companyMax: string;
    messageLength: string;
    messageNoLinks: string;
  };
}

interface TestimonialFormProps {
  locale: Locale;
  labels: TestimonialFormLabels;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]';

export function TestimonialForm({ locale, labels }: TestimonialFormProps) {
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [open, setOpen] = useState(false);
  const form = useTestimonialForm(locale, labels);
  const panelId = `testimonial-form-panel-${baseId}`;

  const handleToggle = () => {
    setOpen((prev) => {
      if (!prev) form.resetTimer();
      return !prev;
    });
  };

  return (
    <div className="mt-10 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={handleToggle}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start text-sm font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)] focus-visible:rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] sm:px-8 sm:text-base"
      >
        <span>{open ? labels.toggleClose : labels.toggleOpen}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'h-5 w-5 shrink-0 transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="border-t border-[var(--border-hairline)] px-6 py-6 sm:px-8 sm:py-8"
      >
        <h3 className="font-[family-name:var(--font-active-display)] text-lg font-bold text-[var(--text-primary)] sm:text-xl">
          {labels.heading}
        </h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{labels.description}</p>

        <form onSubmit={form.handleSubmit} noValidate className="mt-6 space-y-5">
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

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor={`${baseId}-name`} className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
                {labels.nameLabel}
              </label>
              <input
                id={`${baseId}-name`}
                type="text"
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
              <label htmlFor={`${baseId}-role`} className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
                {labels.roleLabel}
              </label>
              <input
                id={`${baseId}-role`}
                type="text"
                value={form.role}
                onChange={(event) => form.setRole(event.target.value)}
                aria-invalid={Boolean(form.errors.role)}
                aria-describedby={form.errors.role ? `${baseId}-role-err` : undefined}
                className={INPUT_CLASS}
              />
              {form.errors.role && (
                <p id={`${baseId}-role-err`} className="mt-1.5 text-xs text-red-500">
                  {form.errors.role}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={`${baseId}-company`} className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
                {labels.companyLabel}
              </label>
              <input
                id={`${baseId}-company`}
                type="text"
                value={form.company}
                onChange={(event) => form.setCompany(event.target.value)}
                aria-invalid={Boolean(form.errors.company)}
                aria-describedby={form.errors.company ? `${baseId}-company-err` : undefined}
                className={INPUT_CLASS}
              />
              {form.errors.company && (
                <p id={`${baseId}-company-err`} className="mt-1.5 text-xs text-red-500">
                  {form.errors.company}
                </p>
              )}
            </div>
          </div>

          <RatingInput
            value={form.rating}
            onChange={form.setRating}
            legend={labels.ratingLabel}
            clearLabel={labels.ratingClear}
            starOptionTemplate={labels.starOption}
          />

          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <label htmlFor={`${baseId}-message`} className="text-sm font-medium text-[var(--text-primary)]">
                {labels.messageLabel}
              </label>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {labels.charCount
                  .replace('{count}', String(form.message.length))
                  .replace('{max}', String(TESTIMONIAL_LIMITS.MESSAGE_MAX))}
              </span>
            </div>
            <textarea
              id={`${baseId}-message`}
              rows={4}
              required
              maxLength={TESTIMONIAL_LIMITS.MESSAGE_MAX}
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

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={form.status === 'submitting'}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
            >
              <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
              <span>{form.status === 'submitting' ? labels.submitting : labels.submit}</span>
            </button>
            <p
              aria-live="polite"
              aria-atomic="true"
              className={cn('text-sm', form.status === 'success' ? 'text-[var(--accent-text)]' : 'text-red-500')}
            >
              {form.feedback}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
