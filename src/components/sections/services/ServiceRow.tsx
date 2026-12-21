import { ArrowDownRight, Plus } from 'lucide-react';
import { SECTION_IDS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Locale, Service } from '@/types';

interface ServiceRowProps {
  service: Service;
  index: number;
  isOpen: boolean;
  locale: Locale;
  numberLabel: string;
  prefersReducedMotion: boolean;
  registerButtonRef: (el: HTMLButtonElement | null) => void;
  onToggle: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
  labels: {
    deliverables: string;
    stack: string;
    startProject: string;
  };
}

export function ServiceRow({
  service,
  isOpen,
  locale,
  numberLabel,
  prefersReducedMotion,
  registerButtonRef,
  onToggle,
  onKeyDown,
  labels,
}: ServiceRowProps) {
  const isRtl = locale === 'ar';
  const headingId = `service-trigger-${service.id}`;
  const panelId = `service-panel-${service.id}`;

  return (
    <div data-service-row="" className="py-2">
      <h3>
        <button
          ref={registerButtonRef}
          id={headingId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          onKeyDown={onKeyDown}
          className="group flex w-full items-center justify-between gap-4 py-6 text-start transition-colors hover:text-[var(--accent-text)] focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)] sm:gap-6 sm:py-8"
        >
          <div className="flex min-w-0 items-baseline gap-4 sm:gap-8">
            <span
              className={cn(
                'inline-block shrink-0 font-[family-name:var(--font-active-display)] text-base font-semibold tabular-nums transition-transform duration-300 sm:text-xl',
                prefersReducedMotion && 'transition-none',
                isOpen
                  ? 'rotate-90 text-[var(--accent-text)] rtl:-rotate-90'
                  : 'text-[var(--text-muted)]'
              )}
            >
              {numberLabel}
            </span>
            <span
              className={cn(
                'font-[family-name:var(--font-active-display)] font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)]',
                isRtl
                  ? 'text-2xl leading-[1.3] tracking-normal sm:text-4xl'
                  : 'text-2xl leading-[1.1] tracking-[-0.02em] sm:text-4xl lg:text-5xl'
              )}
            >
              {service.title[locale]}
            </span>
          </div>

          <span
            aria-hidden="true"
            className={cn(
              'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-primary)] transition-all duration-300 sm:h-12 sm:w-12',
              prefersReducedMotion && 'transition-none',
              isOpen &&
                'rotate-45 border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
            )}
          >
            <Plus className="h-5 w-5" />
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={headingId}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
          prefersReducedMotion && 'transition-none',
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}
      >
        <div className="overflow-hidden">
          <div className="grid gap-8 ps-8 pb-8 sm:ps-14 sm:pb-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {service.summary[locale]}
              </p>
              <a
                href={`#${SECTION_IDS.CONTACT}`}
                tabIndex={isOpen ? 0 : -1}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
              >
                <span>{labels.startProject}</span>
                <ArrowDownRight
                  className="h-4 w-4 rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </a>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[var(--text-muted)] uppercase">
                  {labels.deliverables}
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {service.deliverables.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                      />
                      <span>{item[locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-widest text-[var(--text-muted)] uppercase">
                  {labels.stack}
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {service.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
