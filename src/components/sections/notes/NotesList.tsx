'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { Link } from '@/i18n/navigation';
import { formatPostDate } from '@/lib/blog-utils';
import { ROUTES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { NOTES_CONFIG } from './notes.config';
import type { Locale, Post } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface NotesListProps {
  posts: Post[];
  locale: Locale;
  minReadTemplate: string;
  readLabel: string;
}

export function NotesList({
  posts,
  locale,
  minReadTemplate,
  readLabel,
}: NotesListProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isRtl = locale === 'ar';
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const digitFormatter = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const rows = el.querySelectorAll<HTMLElement>('[data-note-row]');
      if (rows.length === 0) return;

      if (prefersReducedMotion) {
        gsap.set(rows, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        rows,
        { opacity: 0, y: NOTES_CONFIG.reveal.yOffsetPx },
        {
          opacity: 1,
          y: 0,
          duration: NOTES_CONFIG.reveal.durationS,
          stagger: NOTES_CONFIG.reveal.staggerS,
          ease: NOTES_CONFIG.reveal.ease,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: NOTES_CONFIG.reveal.scrollStart,
            once: true,
          },
        }
      );
    }, el);

    return () => {
      ctx.revert();
    };
  }, [posts.length, prefersReducedMotion]);

  return (
    <ul
      ref={listRef}
      className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]"
    >
      {posts.map((post) => {
        const formattedDate = formatPostDate(post.publishedAt, locale);
        const readTimeLabel = minReadTemplate.replace(
          '{minutes}',
          digitFormatter.format(post.readingTimeMinutes)
        );

        return (
          <li key={post.id} data-note-row="">
            <Link
              href={`${ROUTES.BLOG}/${post.slug}`}
              className="group grid gap-5 py-8 transition-colors focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)] sm:py-10 lg:grid-cols-12 lg:items-center lg:gap-8"
            >
              <div className="lg:col-span-9">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[var(--text-muted)] tabular-nums">
                  <time dateTime={post.publishedAt}>{formattedDate}</time>
                  <span aria-hidden="true">·</span>
                  <span>{readTimeLabel}</span>
                </div>

                <h3
                  className={cn(
                    'mt-3 font-[family-name:var(--font-active-display)] font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)]',
                    isRtl
                      ? 'text-2xl leading-[1.3] tracking-normal sm:text-3xl'
                      : 'text-2xl leading-[1.12] tracking-[-0.02em] sm:text-3xl lg:text-4xl'
                  )}
                >
                  {post.title[locale]}
                </h3>

                <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {post.excerpt[locale]}
                </p>

                <ul className="mt-4 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center gap-3 text-sm font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)] lg:col-span-3 lg:justify-end">
                <span className="lg:sr-only">{readLabel}</span>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-hairline)] transition-all duration-300 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]">
                  <DirectionalArrow
                    className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
