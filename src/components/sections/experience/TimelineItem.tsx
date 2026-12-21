import { ArrowUpRight } from 'lucide-react';
import { formatYearMonth, resolveCompanyName } from '@/lib/experience-utils';
import { isSafeHttpsUrl } from '@/lib/sanitize';
import { cn } from '@/lib/utils';
import type { Experience, ExperienceKind, Locale } from '@/types';

export interface TimelineItemLabels {
  present: string;
  highlightsLabel: string;
  visitLink: string;
  kinds: Record<ExperienceKind, string>;
}

interface TimelineItemProps {
  item: Experience;
  locale: Locale;
  isActive: boolean;
  prefersReducedMotion: boolean;
  labels: TimelineItemLabels;
}

export function TimelineItem({
  item,
  locale,
  isActive,
  prefersReducedMotion,
  labels,
}: TimelineItemProps) {
  const companyName = resolveCompanyName(item.company, locale);
  const startFormatted = formatYearMonth(item.startDate, locale);
  const endFormatted =
    item.endDate !== null ? formatYearMonth(item.endDate, locale) : labels.present;
  const safeLink = item.link && isSafeHttpsUrl(item.link) ? item.link : null;
  const isRtl = locale === 'ar';

  return (
    <li
      data-timeline-item=""
      data-active={isActive || prefersReducedMotion ? 'true' : 'false'}
      className={cn(
        'relative ps-10 transition-opacity duration-300 sm:ps-14',
        isActive || prefersReducedMotion ? 'opacity-100' : 'opacity-45'
      )}
    >
      {/* Timeline dot positioned over the vertical rail */}
      <span
        data-timeline-dot=""
        aria-hidden="true"
        className={cn(
          'absolute top-2 start-0 h-4 w-4 rounded-full border-2 transition-colors duration-300',
          isActive || prefersReducedMotion
            ? 'border-[var(--accent)] bg-[var(--accent)] ring-4 ring-[var(--bg-canvas)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-canvas)]'
        )}
      />

      <article className="pb-16 last:pb-0 sm:pb-20">
        {/* Date range + kind badge */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium tracking-wide text-[var(--text-muted)] uppercase sm:text-sm">
          <div className="flex items-center gap-2 tabular-nums">
            <time dateTime={item.startDate}>{startFormatted}</time>
            <span aria-hidden="true">–</span>
            {item.endDate !== null ? (
              <time dateTime={item.endDate}>{endFormatted}</time>
            ) : (
              <span>{endFormatted}</span>
            )}
          </div>
          <span
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-[var(--border-strong)]"
          />
          <span className="rounded-full border border-[var(--border-hairline)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
            {labels.kinds[item.kind]}
          </span>
          {item.location && (
            <>
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-[var(--border-strong)]"
              />
              <span className="normal-case">{item.location[locale]}</span>
            </>
          )}
        </div>

        {/* Role & company in large type */}
        <h3
          className={cn(
            'mt-3 font-[family-name:var(--font-active-display)] font-bold text-[var(--text-primary)]',
            isRtl
              ? 'text-2xl leading-[1.3] tracking-normal sm:text-3xl'
              : 'text-2xl leading-[1.15] tracking-[-0.02em] sm:text-4xl'
          )}
        >
          {item.role[locale]}
        </h3>
        <p className="mt-1 font-[family-name:var(--font-active-display)] text-base font-semibold text-[var(--accent-text)] sm:text-lg">
          {companyName}
        </p>

        {/* One-line summary */}
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
          {item.summary[locale]}
        </p>

        {/* Highlights list */}
        <ul
          aria-label={labels.highlightsLabel}
          className="mt-5 max-w-2xl space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
        >
          {item.highlights.map((highlight, index) => (
            <li key={index} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
              />
              <span>{highlight[locale]}</span>
            </li>
          ))}
        </ul>

        {/* Stack chips + optional link */}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ul className="flex flex-wrap gap-2">
            {item.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
              >
                {tech}
              </li>
            ))}
          </ul>

          {safeLink && (
            <a
              href={safeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-[var(--accent-text)] underline-offset-4 transition-opacity hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
            >
              <span>{labels.visitLink}</span>
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}
