'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback, useEffect, useRef, useState } from 'react';
import { readSiteHeaderHeightPx } from '@/lib/particles';
import { FEATURED_CONFIG } from './featured.config';
import {
  computeActiveCardIndex,
  computeCardContentVisuals,
  computeFocusProgressForCard,
  computeHorizontalCardSize,
  computeHorizontalTimelineMetrics,
  computeHorizontalTimelineState,
  formatCardProgressLabel,
  shouldPinFeaturedSection,
  type HorizontalTimelineMetrics,
} from './featuredMath';

gsap.registerPlugin(ScrollTrigger);

function dispatchProgress(index: number, progress: number, instant = false): void {
  window.dispatchEvent(
    new CustomEvent(FEATURED_CONFIG.anchorProgressEventName, {
      detail: {
        selector: '[data-featured-card]',
        index,
        progress,
        instant,
      },
    })
  );
}

function dispatchTranslate(x: number, y: number): void {
  window.dispatchEvent(
    new CustomEvent(FEATURED_CONFIG.anchorTranslateEventName, {
      detail: {
        selector: '[data-featured-card]',
        x,
        y,
      },
    })
  );
}

function dispatchRemeasure(): void {
  window.dispatchEvent(new CustomEvent(FEATURED_CONFIG.anchorPinChangeEventName));
}

function isValidElementRect(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  return (
    Number.isFinite(r.left) &&
    Number.isFinite(r.top) &&
    Number.isFinite(r.width) &&
    Number.isFinite(r.height) &&
    r.width > 0 &&
    r.height > 0
  );
}

function sanitizeCardProgress(value: number, el?: HTMLElement): number {
  if (!Number.isFinite(value)) return 1;
  if (el && !isValidElementRect(el)) return 1;
  return value;
}

/** Mobile/tablet unpinned behavior: sync DOM content opacity/translate with particle progress. */
function applyCardDomProgress(el: HTMLElement, progress: number): void {
  const safeProgress = Number.isFinite(progress) ? progress : 1;
  const { opacity, translateY, pointerInteractive } = computeCardContentVisuals(safeProgress);
  el.dataset.cardProgress = safeProgress.toFixed(3);
  el.dataset.assembled = pointerInteractive ? 'true' : 'false';
  el.style.pointerEvents = pointerInteractive ? 'auto' : 'none';
  const content = el.querySelector<HTMLElement>('[data-featured-card-content]');
  if (content) {
    content.style.opacity = opacity.toFixed(3);
    content.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`;
  }
}

/** Desktop pinned behavior: keep frames and text always visible while icons assemble from dust. */
function applyDesktopCardIconState(el: HTMLElement, progress: number): void {
  const safeProgress = Number.isFinite(progress) ? progress : 1;
  el.dataset.cardProgress = safeProgress.toFixed(3);
  el.dataset.assembled = safeProgress >= 0.85 ? 'true' : 'false';
  el.style.pointerEvents = 'auto';
  const content = el.querySelector<HTMLElement>('[data-featured-card-content]');
  if (content) {
    content.style.opacity = '1';
    content.style.transform = '';
  }
}

function readOuterVerticalGaps(pinEl: HTMLElement): number {
  const pinStyle = window.getComputedStyle(pinEl);
  const padY =
    (Number.parseFloat(pinStyle.paddingTop) || 0) +
    (Number.parseFloat(pinStyle.paddingBottom) || 0);
  const headerEl = pinEl.querySelector<HTMLElement>('[data-featured-header]');
  const ctaEl = pinEl.querySelector<HTMLElement>('[data-featured-cta]');
  const headerMb = headerEl
    ? Number.parseFloat(window.getComputedStyle(headerEl).marginBottom) || 0
    : 24;
  const ctaMt = ctaEl ? Number.parseFloat(window.getComputedStyle(ctaEl).marginTop) || 0 : 24;
  return Math.max(0, padY + headerMb + ctaMt);
}

export interface UseFeaturedSequenceResult {
  pinContainerRef: React.RefObject<HTMLDivElement | null>;
  gridRef: React.RefObject<HTMLDivElement | null>;
  isLargeRow: boolean;
  completeCardInstantly: (index: number) => void;
}

/**
 * Manages the desktop (>= 1200px) pinned horizontal scroll track driven by vertical
 * ScrollTrigger scrub (synced with Lenis):
 * - Pins at exact 100svh - header height when top reaches bottom of header.
 * - Lead-in (80vh, no horizontal travel): fully visible icons assemble one after another.
 * - Travel: track slides horizontally; remaining icons assemble once >= 80% visible.
 * - Hold (30vh): calm pause before unpin.
 * - Keeps frames & text visible, reverses cleanly, mirrors RTL, and keeps < 1200px unchanged.
 */
export function useFeaturedSequence(
  cardCount: number,
  prefersReducedMotion: boolean,
  isRtl: boolean
): UseFeaturedSequenceResult {
  const pinContainerRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const forcedCompleteRef = useRef<Set<number>>(new Set());
  const progressRef = useRef<number[]>(Array.from({ length: cardCount }, () => 1));
  const baseCardRectsRef = useRef<{ left: number; width: number }[]>([]);
  const maxTranslateRef = useRef(0);
  const timelineRef = useRef<HorizontalTimelineMetrics>(
    computeHorizontalTimelineMetrics(900, 0)
  );
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const [stageOff, setStageOff] = useState(false);
  const [isLargeRow, setIsLargeRow] = useState(false);
  const [layoutTick, setLayoutTick] = useState(0);

  const completeCardInstantly = useCallback(
    (index: number) => {
      forcedCompleteRef.current.add(index);
      progressRef.current[index] = 1;
      const grid = gridRef.current;
      const card = grid?.querySelector<HTMLElement>(`[data-card-index="${index}"]`);
      if (card) {
        if (pinTriggerRef.current) {
          applyDesktopCardIconState(card, 1);
        } else {
          applyCardDomProgress(card, 1);
        }
      }
      dispatchProgress(index, 1, true);

      const st = pinTriggerRef.current;
      const base = baseCardRectsRef.current[index];
      const maxTranslate = maxTranslateRef.current;
      if (st && base && maxTranslate > 0) {
        const focusProgress = computeFocusProgressForCard({
          cardBaseLeft: base.left,
          cardWidth: base.width,
          viewportW: window.innerWidth,
          maxTranslatePx: maxTranslate,
          isRtl,
          timeline: timelineRef.current,
        });
        const targetScrollY = st.start + focusProgress * (st.end - st.start);
        window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
      }
    },
    [isRtl]
  );

  useEffect(() => {
    const syncStageAttr = () => setStageOff(document.documentElement.dataset.stage === 'off');
    syncStageAttr();
    const observer = new MutationObserver(syncStageAttr);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-stage'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let timer = 0;
    const syncWidth = () => setIsLargeRow(window.innerWidth >= FEATURED_CONFIG.largeScreenMinPx);
    syncWidth();
    const onResize = () => {
      syncWidth();
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setLayoutTick((v) => v + 1), 160);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const pinEl = pinContainerRef.current;
    const grid = gridRef.current;
    if (!pinEl || !grid) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-featured-card]'));
    if (cards.length === 0) return;

    const progressEl = pinEl.querySelector<HTMLElement>('[data-featured-progress]');
    const updateProgressLabel = (perCard: readonly number[]) => {
      if (!progressEl) return;
      const activeIdx = computeActiveCardIndex(perCard);
      progressEl.textContent = formatCardProgressLabel(activeIdx, cards.length);
    };

    const syncDesktopCardSizeVar = () => {
      if (window.innerWidth < FEATURED_CONFIG.largeScreenMinPx) {
        pinEl.style.removeProperty('--featured-card-size');
        return;
      }
      const headerEl = pinEl.querySelector<HTMLElement>('[data-featured-header]');
      const ctaEl = pinEl.querySelector<HTMLElement>('[data-featured-cta]');
      const cardSize = computeHorizontalCardSize(window.innerWidth, window.innerHeight, {
        headerH: readSiteHeaderHeightPx(),
        sectionHeadingH:
          headerEl?.offsetHeight ?? FEATURED_CONFIG.desktopDefaultSectionHeadingPx,
        buttonH: ctaEl?.offsetHeight ?? FEATURED_CONFIG.desktopDefaultButtonPx,
        gapsPx: readOuterVerticalGaps(pinEl),
      });
      pinEl.style.setProperty('--featured-card-size', `${Math.max(0, Math.floor(cardSize))}px`);
    };

    const showAllComplete = () => {
      grid.style.transform = '';
      dispatchTranslate(0, 0);
      const allDone = cards.map(() => 1);
      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i];
        if (card) applyCardDomProgress(card, 1);
        progressRef.current[i] = 1;
        dispatchProgress(i, 1, true);
      }
      updateProgressLabel(allDone);
      dispatchRemeasure();
    };

    if (prefersReducedMotion || stageOff) {
      pinTriggerRef.current = null;
      baseCardRectsRef.current = [];
      maxTranslateRef.current = 0;
      syncDesktopCardSizeVar();
      showAllComplete();
      return () => {
        pinEl.style.removeProperty('--featured-card-size');
        grid.style.transform = '';
        dispatchTranslate(0, 0);
      };
    }

    forcedCompleteRef.current.clear();
    const canPin = shouldPinFeaturedSection({
      viewportW: window.innerWidth,
      viewportH: window.innerHeight,
    });

    let cancelled = false;
    let rafId = 0;
    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;

    const measureTrackBase = (): { maxTranslate: number; timeline: HorizontalTimelineMetrics } => {
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      syncDesktopCardSizeVar();
      const prevTransform = grid.style.transform;
      grid.style.transform = 'translate3d(0px, 0, 0)';
      const maxTranslate = Math.max(0, grid.scrollWidth - viewportW);
      maxTranslateRef.current = maxTranslate;
      baseCardRectsRef.current = cards.map((card) => {
        const r = card.getBoundingClientRect();
        return { left: r.left, width: r.width };
      });
      grid.style.transform = prevTransform;
      const timeline = computeHorizontalTimelineMetrics(viewportH, maxTranslate);
      timelineRef.current = timeline;
      return { maxTranslate, timeline };
    };

    const ctx = gsap.context(() => {
      if (canPin) {
        measureTrackBase();

        const applyDesktopTimeline = (overall: number, pinActive: boolean, instant = false) => {
          const safeOverall = Number.isFinite(overall) ? overall : 0;
          const state = computeHorizontalTimelineState({
            overallProgress: safeOverall,
            pinActive,
            baseCards: baseCardRectsRef.current,
            viewportW,
            maxTranslatePx: maxTranslateRef.current,
            timeline: timelineRef.current,
            isRtl,
          });

          grid.style.transform = `translate3d(${state.translateX.toFixed(2)}px, 0, 0)`;
          dispatchTranslate(state.translateX, 0);

          const effective = new Array<number>(cards.length);
          for (let i = 0; i < cards.length; i += 1) {
            const card = cards[i];
            const computed = state.cardProgress[i] ?? 0;
            const raw = forcedCompleteRef.current.has(i) ? 1 : computed;
            const p = Number.isFinite(raw) ? raw : 1;
            effective[i] = p;
            progressRef.current[i] = p;
            if (card) applyDesktopCardIconState(card, p);
            dispatchProgress(i, p, instant);
          }
          updateProgressLabel(effective);
        };

        const st = ScrollTrigger.create({
          trigger: pinEl,
          start: () => `top top+=${readSiteHeaderHeightPx()}`,
          end: () => `+=${Math.max(1, Math.round(measureTrackBase().timeline.totalPx))}`,
          pin: true,
          pinSpacing: true,
          scrub: FEATURED_CONFIG.pinScrubSmoothing,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) =>
            applyDesktopTimeline(self.progress, self.isActive || self.progress > 0, false),
          onToggle: () => dispatchRemeasure(),
          onEnter: (self) => {
            applyDesktopTimeline(self.progress, true, false);
            dispatchRemeasure();
          },
          onLeave: () => {
            applyDesktopTimeline(1, true, false);
            dispatchRemeasure();
          },
          onEnterBack: (self) => {
            applyDesktopTimeline(self.progress, true, false);
            dispatchRemeasure();
          },
          onLeaveBack: () => {
            applyDesktopTimeline(0, false, true);
            dispatchRemeasure();
          },
          onRefresh: (self) => {
            measureTrackBase();
            applyDesktopTimeline(self.progress, self.isActive || self.progress > 0, false);
            dispatchRemeasure();
          },
        });
        pinTriggerRef.current = st;
        // Start loose dust before pin engages; full timeline engages once pin is active.
        applyDesktopTimeline(st.progress, st.isActive || st.progress > 0, true);
        dispatchRemeasure();
        return;
      }

      // Unpinned mobile/tablet/short-viewport per-card scroll entry (unchanged)
      pinEl.style.removeProperty('--featured-card-size');
      pinTriggerRef.current = null;
      baseCardRectsRef.current = [];
      maxTranslateRef.current = 0;
      grid.style.transform = '';
      dispatchTranslate(0, 0);

      cards.forEach((card, index) => {
        const updateCard = (raw: number, instant = false) => {
          const base = forcedCompleteRef.current.has(index) ? 1 : raw;
          const p = sanitizeCardProgress(base, card);
          progressRef.current[index] = p;
          applyCardDomProgress(card, p);
          dispatchProgress(index, p, instant);
          updateProgressLabel(progressRef.current);
        };
        const st = ScrollTrigger.create({
          trigger: card,
          start: FEATURED_CONFIG.cardEntryStart,
          end: FEATURED_CONFIG.cardEntryEnd,
          scrub: FEATURED_CONFIG.cardScrubSmoothing,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateCard(self.progress, false),
          onRefresh: (self) => updateCard(self.progress, false),
        });
        updateCard(st.progress, true);
      });
      dispatchRemeasure();
    }, pinEl);

    const scheduleRefresh = () => {
      if (cancelled) return;
      // Sort triggers by DOM order so pins above #projects (hero) calculate their spacers first.
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      dispatchRemeasure();
    };

    rafId = window.requestAnimationFrame(scheduleRefresh);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(scheduleRefresh);
    }
    if (document.readyState !== 'complete') {
      window.addEventListener('load', scheduleRefresh, { once: true });
    }

    return () => {
      cancelled = true;
      pinTriggerRef.current = null;
      baseCardRectsRef.current = [];
      maxTranslateRef.current = 0;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('load', scheduleRefresh);
      ctx.revert();
      pinEl.style.removeProperty('--featured-card-size');
      grid.style.transform = '';
      dispatchTranslate(0, 0);
      dispatchRemeasure();
    };
  }, [cardCount, prefersReducedMotion, stageOff, layoutTick, isRtl]);

  return { pinContainerRef, gridRef, isLargeRow, completeCardInstantly };
}
