'use client';

import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ProjectVisual } from '@/components/ui/ProjectVisual';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { Link } from '@/i18n/navigation';
import { buildCardImageClipPath, CARD_FRAME_RATIOS } from '@/lib/particles';
import { cn } from '@/lib/utils';
import { CardWindowFrame } from './CardWindowFrame';
import { FEATURED_CONFIG } from './featured.config';
import type { Locale, Project } from '@/types';

export interface FeaturedCardProps {
  project: Project;
  index: number;
  locale: Locale;
  ariaLabel: string;
  /** Matches the active card aspect ratio so the SVG frame and image clip-path match. */
  isLargeRow: boolean;
  /** Controlled active reveal state on coarse-pointer/mobile viewports. */
  mobileActive?: boolean;
  /** Immediately completes particle & DOM assembly when focused by keyboard. */
  onKeyboardFocus?: (index: number) => void;
}

const COLLAPSED_WIPE = 'inset(100% 0% 0% 0%)';
const EXPANDED_WIPE = 'inset(0% 0% 0% 0%)';

/**
 * Real interactive card link layered over its anchored icon-only particle target.
 * Renders an always-visible 1.5px inline SVG frame and fades out the card's own text
 * on reveal (keeping it in the DOM for screen readers) so image text never overlaps.
 */
export function FeaturedCard({
  project,
  index,
  locale,
  ariaLabel,
  isLargeRow,
  mobileActive = false,
  onKeyboardFocus,
}: FeaturedCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const visualRef = useRef<HTMLDivElement | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const pointerOriginRef = useRef<{ x: number; y: number } | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const isRtl = locale === 'ar';
  const isRevealed = hovered || focused || mobileActive;
  const isRemoteImage = project.cover.kind === 'remote';
  const indexLabel = String(index + 1).padStart(2, '0');
  const title = project.title[locale];
  const category = project.category[locale];
  const frameStyle = FEATURED_CONFIG.cardFrameStyle;
  const cardAspect = isLargeRow ? FEATURED_CONFIG.desktopAspect : FEATURED_CONFIG.tabletAspect;

  const frameClipPath = useMemo(
    () => buildCardImageClipPath(frameStyle, isRtl, cardAspect),
    [frameStyle, isRtl, cardAspect]
  );

  useEffect(() => {
    const el = visualRef.current;
    if (!el) return;
    tweenRef.current?.kill();

    if (prefersReducedMotion) {
      gsap.set(el, {
        clipPath: EXPANDED_WIPE,
        opacity: FEATURED_CONFIG.reducedMotionImageOpacity,
      });
      return;
    }

    gsap.set(el, { opacity: 1 });
    const origin = pointerOriginRef.current;
    if (isRevealed) {
      const startClip = origin ? `circle(0% at ${origin.x}% ${origin.y}%)` : COLLAPSED_WIPE;
      const targetClip = origin ? `circle(150% at ${origin.x}% ${origin.y}%)` : EXPANDED_WIPE;
      tweenRef.current = gsap.fromTo(
        el,
        { clipPath: startClip },
        {
          clipPath: targetClip,
          duration: FEATURED_CONFIG.revealDurationS,
          ease: FEATURED_CONFIG.revealEase,
          overwrite: true,
        }
      );
      return;
    }

    tweenRef.current = gsap.to(el, {
      clipPath: origin ? `circle(0% at ${origin.x}% ${origin.y}%)` : COLLAPSED_WIPE,
      duration: FEATURED_CONFIG.unrevealDurationS,
      ease: FEATURED_CONFIG.unrevealEase,
      overwrite: true,
    });

    return () => {
      tweenRef.current?.kill();
    };
  }, [isRevealed, prefersReducedMotion]);

  const recordPointerOrigin = (event: React.PointerEvent<HTMLAnchorElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.width > 0 ? ((event.clientX - rect.left) / rect.width) * 100 : 50;
    const y = rect.height > 0 ? ((event.clientY - rect.top) / rect.height) * 100 : 50;
    pointerOriginRef.current = {
      x: Math.max(0, Math.min(100, Math.round(x))),
      y: Math.max(0, Math.min(100, Math.round(y))),
    };
  };

  const bodyTopPaddingStyle =
    frameStyle === 'window'
      ? { paddingTop: `${(CARD_FRAME_RATIOS.window.barHeightRatio * 100 + 3).toFixed(1)}%` }
      : undefined;

  return (
    <Link
      href={`/projects/${project.slug}`}
      data-featured-card=""
      data-card-index={index}
      data-card-progress="1.000"
      data-frame-style={frameStyle}
      data-assembled="true"
      data-revealed={isRevealed ? 'true' : 'false'}
      aria-label={ariaLabel}
      onPointerEnter={(e) => {
        if (e.pointerType === 'touch') return;
        recordPointerOrigin(e);
        setHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'touch') return;
        recordPointerOrigin(e);
        setHovered(false);
      }}
      onFocus={() => {
        pointerOriginRef.current = null;
        setFocused(true);
        onKeyboardFocus?.(index);
      }}
      onBlur={() => {
        pointerOriginRef.current = null;
        setFocused(false);
      }}
      className={cn(
        'group relative flex flex-col overflow-hidden bg-transparent',
        'max-[1199px]:aspect-[4/3] max-[1199px]:w-full',
        'min-[1200px]:h-[var(--featured-card-size,min(31vw,56vh,450px))] min-[1200px]:w-[var(--featured-card-size,min(31vw,56vh,450px))] min-[1200px]:flex-none',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]'
      )}
    >
      {/* Always-visible 1.5px inline SVG window/chamfer frame */}
      <CardWindowFrame style={frameStyle} aspect={cardAspect} isRtl={isRtl} />

      {/* Frame-exact outer clip wrapper matching the SVG frame body geometry */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ clipPath: frameClipPath }}
      >
        <div
          ref={visualRef}
          data-featured-card-visual=""
          className="absolute inset-0"
          style={
            prefersReducedMotion
              ? { opacity: FEATURED_CONFIG.reducedMotionImageOpacity, clipPath: EXPANDED_WIPE }
              : { clipPath: COLLAPSED_WIPE }
          }
        >
          <ProjectVisual
            image={project.cover}
            title={title}
            locale={locale}
            compact
            sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 25vw"
            className="h-full w-full rounded-none border-0"
          />
          {isRemoteImage ? (
            <>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div
                data-featured-remote-title=""
                className={cn(
                  'absolute inset-x-0 bottom-0 p-4 transition-opacity duration-300 sm:p-5',
                  isRevealed ? 'opacity-100' : 'opacity-0'
                )}
              >
                <span className="line-clamp-2 font-[family-name:var(--font-active-display)] text-lg font-semibold leading-snug text-white sm:text-xl min-[1200px]:text-lg">
                  {title}
                </span>
              </div>
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          )}
        </div>
      </div>

      {/* Scroll-assembled DOM content wrapper (outer controls assembly; inner fades on reveal) */}
      <div
        data-featured-card-content=""
        style={bodyTopPaddingStyle}
        className="relative z-10 flex h-full w-full flex-col will-change-[transform,opacity]"
      >
        <div
          data-featured-card-text=""
          className={cn(
            'flex h-full w-full flex-col justify-between p-4 transition-opacity duration-300 sm:p-5',
            isRevealed ? 'opacity-0' : 'opacity-100'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-[family-name:var(--font-active-display)] text-xs font-semibold tracking-wider text-[var(--accent-text)] tabular-nums">
              {indexLabel}
            </span>
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/55 text-[var(--text-primary)]"
            >
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
            </span>
          </div>

          <div className="flex flex-col gap-1 pt-6">
            <h3 className="font-[family-name:var(--font-active-display)] text-lg font-semibold leading-snug text-[var(--text-primary)] sm:text-xl min-[1200px]:text-lg">
              {title}
            </h3>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-secondary)] sm:text-sm">
              <span>{category}</span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <span className="tabular-nums">{project.year}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
