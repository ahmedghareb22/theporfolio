'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { ProjectVisual } from '@/components/ui/ProjectVisual';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { ProjectRow } from './ProjectRow';
import { PROJECTS_CONFIG } from './projects.config';
import { useProjectPreview } from './useProjectPreview';
import type { Locale, Project } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsListProps {
  projects: Project[];
  locale: Locale;
  viewLabel: string;
  allProjectsLabel?: string;
  showAllLink?: boolean;
}

export function ProjectsList({
  projects,
  locale,
  viewLabel,
  allProjectsLabel,
  showAllLink = false,
}: ProjectsListProps) {
  const isRtl = locale === 'ar';
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const prefersReducedMotion = useReducedMotion();

  const {
    listRef,
    previewRef,
    slideRefs,
    rowRefs,
    handleRowPointerEnter,
    handleListPointerMove,
    handleListPointerLeave,
    handleRowFocus,
    handleListBlur,
  } = useProjectPreview({
    isRtl,
    itemCount: projects.length,
  });

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const rows = listEl.querySelectorAll('[data-project-row]');
      const titles = listEl.querySelectorAll('[data-project-title]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: listEl,
          start: PROJECTS_CONFIG.revealScrollStart,
          once: true,
        },
      });

      tl.fromTo(
        rows,
        { opacity: 0, y: PROJECTS_CONFIG.revealYOffsetPx },
        {
          opacity: 1,
          y: 0,
          duration: PROJECTS_CONFIG.revealDurationS,
          stagger: PROJECTS_CONFIG.revealStaggerS,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0
      ).fromTo(
        titles,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: PROJECTS_CONFIG.revealDurationS + 0.1,
          stagger: PROJECTS_CONFIG.revealStaggerS,
          ease: 'power4.out',
          clearProps: 'transform',
        },
        0
      );
    }, listEl);

    return () => {
      ctx.revert();
    };
  }, [listRef, prefersReducedMotion, projects.length]);

  return (
    <div className="relative">
      <ul
        ref={listRef}
        onPointerMove={handleListPointerMove}
        onPointerLeave={handleListPointerLeave}
        onBlur={handleListBlur}
        className="group/list divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]"
      >
        {projects.map((project, index) => (
          <ProjectRow
            key={project.id}
            project={project}
            index={index}
            locale={locale}
            viewLabel={viewLabel}
            registerRowRef={(el) => {
              rowRefs.current[index] = el;
            }}
            onPointerEnter={(event) => handleRowPointerEnter(index, event)}
            onFocus={(event) => handleRowFocus(index, event)}
          />
        ))}

        {showAllLink && allProjectsLabel && (
          <li data-project-row="">
            <Link
              href={ROUTES.PROJECTS}
              className="group/all flex items-center justify-between gap-4 py-8 text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)] focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
            >
              <span
                className={cn(
                  'font-[family-name:var(--font-active-display)] font-bold',
                  isRtl ? 'text-2xl sm:text-3xl' : 'text-2xl tracking-tight sm:text-3xl'
                )}
              >
                {allProjectsLabel}
              </span>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] transition-all duration-300 group-hover/all:border-[var(--accent)] group-hover/all:bg-[var(--accent)] group-hover/all:text-[var(--accent-ink)]">
                <DirectionalArrow
                  className="h-5 w-5 transition-transform duration-300 group-hover/all:translate-x-0.5 rtl:group-hover/all:-translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </li>
        )}
      </ul>

      {/* Single reusable floating preview card (desktop fine pointer only) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 hidden h-[248px] w-[380px] overflow-hidden rounded-xl shadow-2xl will-change-transform [@media(hover:hover)_and_(pointer:fine)]:block"
      >
        {projects.map((project, index) => (
          <div
            key={project.id}
            ref={(el) => {
              slideRefs.current[index] = el;
            }}
            className="absolute inset-0 opacity-0 transition-opacity duration-200 data-[active=true]:opacity-100"
          >
            <ProjectVisual
              image={project.cover}
              title={project.title[locale]}
              locale={locale}
              className="h-full w-full"
              sizes="380px"
              compact
            />
          </div>
        ))}
      </div>
    </div>
  );
}
