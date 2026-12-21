'use client';

import { Star } from 'lucide-react';
import { TESTIMONIAL_LIMITS } from '@/lib/schemas/testimonial';
import { cn } from '@/lib/utils';

interface RatingInputProps {
  value: number | undefined;
  onChange: (rating: number | undefined) => void;
  legend: string;
  clearLabel: string;
  starOptionTemplate: string;
}

const RATING_OPTIONS = Array.from(
  { length: TESTIMONIAL_LIMITS.RATING_MAX },
  (_, index) => index + 1
);

export function RatingInput({
  value,
  onChange,
  legend,
  clearLabel,
  starOptionTemplate,
}: RatingInputProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-[var(--text-primary)]">
        {legend}
      </legend>
      <div className="flex flex-wrap items-center gap-2">
        {RATING_OPTIONS.map((option) => {
          const selected = value !== undefined && option <= value;
          const isExact = value === option;
          return (
            <label
              key={option}
              className={cn(
                'inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--accent-text)]',
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-text)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
              )}
            >
              <input
                type="radio"
                name="testimonial-rating"
                value={option}
                checked={isExact}
                onChange={() => onChange(option)}
                className="sr-only"
                aria-label={starOptionTemplate.replace('{count}', String(option))}
              />
              <Star
                className={cn('h-4 w-4', selected && 'fill-current')}
                aria-hidden="true"
              />
            </label>
          );
        })}

        {value !== undefined && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="ms-1 text-xs font-medium text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
          >
            {clearLabel}
          </button>
        )}
      </div>
    </fieldset>
  );
}
