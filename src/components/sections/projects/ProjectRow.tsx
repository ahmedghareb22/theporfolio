'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ProjectVisual } from '@/components/ui/ProjectVisual';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { PROJECTS_CONFIG } from './projects.config';
import type { Locale, Project } from '@/types';

interface ProjectRowProps {
  project: Project;
  index: number;
  locale: Locale;
  viewLabel: string;
  registerRowRef: (el: HTMLLIElement | null) => void;
  onPointerEnter: (event: React.PointerEvent<HTMLAnchorElement>) => void;
  onFocus: (event: React.FocusEvent<HTMLAnchorElement>) => void;
}

export function ProjectRow({
  project,
  index,
  locale,
  viewLabel,
  registerRowRef,
  onPointerEnter,
  onFocus,
}: ProjectRowProps) {
  const isRtl = locale === 'ar';
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const displayIndex = String(index + 1).padStart(2, '0');
  const title = project.title[locale];
  const category = project.category[locale];
  const visibleStack = project.stack.slice(0, PROJECTS_CONFIG.maxStackChipsInRow);

  return (
    <li
      ref={registerRowRef}
      data-project-row=""
      className={cn(
        'transition-opacity duration-300',
        'group-data-[has-active=true]/list:opacity-35 data-[active=true]:opacity-100'
      )}
    >
      <Link
        href={`${ROUTES.PROJECTS}/${project.slug}`}
        aria-label={`${title} — ${category}, ${project.year}. ${viewLabel}`}
        onPointerEnter={onPointerEnter}
        onFocus={onFocus}
        className={cn(
          'group/row block py-7 transition-colors duration-200 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]',
          '[@media(hover:hover)_and_(pointer:fine)]:py-9 lg:[@media(hover:hover)_and_(pointer:fine)]:py-11'
        )}
      >
        {/* Coarse pointer / mobile stacked card cover */}
        <div className="mb-5 block [@media(hover:hover)_and_(pointer:fine)]:hidden">
          <ProjectVisual
            image={project.cover}
            title={title}
            locale={locale}
            className="aspect-[16/10] w-full"
            sizes="(max-width: 768px) 100vw, 720px"
            compact
          />
        </div>

        <div className="grid items-center gap-4 lg:grid-cols-12 lg:gap-6">
          {/* Index */}
          <div className="flex items-center justify-between gap-4 lg:col-span-1 lg:block">
            <span className="text-xs font-medium tracking-[0.14em] text-[var(--text-muted)] tabular-nums">
              {displayIndex}
            </span>
            <span className="text-xs text-[var(--text-secondary)] tabular-nums lg:hidden">
              {category} · {project.year}
            </span>
          </div>

          {/* Huge Title with slide-up mask container */}
          <div className="overflow-hidden lg:col-span-6">
            <span
              data-project-title=""
              className={cn(
                'block font-[family-name:var(--font-active-display)] font-extrabold text-[var(--text-primary)] transition-transform duration-300 ease-out',
                'group-hover/row:translate-x-2 group-hover/row:text-[var(--accent-text)] rtl:group-hover/row:-translate-x-2',
                isRtl
                  ? 'text-[clamp(2rem,5vw,4.25rem)] leading-[1.18] tracking-normal'
                  : 'text-[clamp(2.125rem,5.4vw,4.75rem)] leading-[0.96] tracking-[-0.035em]'
              )}
            >
              {title}
            </span>
          </div>

          {/* Category, Year & Stack */}
          <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end lg:text-end">
            <p className="hidden text-sm text-[var(--text-secondary)] tabular-nums lg:block">
              <span>{category}</span>
              <span className="mx-2 text-[var(--text-muted)]" aria-hidden="true">
                /
              </span>
              <span>{project.year}</span>
            </p>
            <ul className="flex flex-wrap gap-1.5 lg:justify-end">
              {visibleStack.map((tech) => (
                <li
                  key={tech}
                  dir="ltr"
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          {/* Directional Arrow */}
          <div className="flex items-center justify-end lg:col-span-1">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-primary)] transition-all duration-300 group-hover/row:border-[var(--accent)] group-hover/row:bg-[var(--accent)] group-hover/row:text-[var(--accent-ink)]">
              <DirectionalArrow
                className="h-5 w-5 transition-transform duration-300 group-hover/row:translate-x-0.5 rtl:group-hover/row:-translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
