import {
  computeAnchorUniformsFromRects,
  type AnchorUniformFrame,
  type DocumentRect,
  type WorldBounds,
} from '@/lib/particles';

export interface AnchorControllerOptions {
  selector: string;
  maxAnchors: number;
  getWorldBounds: () => WorldBounds;
  onTransforms: (frame: AnchorUniformFrame) => void;
  onHoverChange: (index: number, active: boolean) => void;
  onProgressChange?: (index: number, progress: number, instant: boolean) => void;
}

export interface AnchorControllerHandle {
  /** Re-measures DOM elements into cached rects (viewport-space if pinned, doc-space otherwise). */
  measure: () => void;
  /** Recomputes world offsets strictly from cached rects (zero layout reads in rAF). */
  syncScroll: () => void;
  /** Releases all observers and event listeners. */
  dispose: () => void;
}

function isInsideFixedPin(el: HTMLElement): boolean {
  let curr: HTMLElement | null = el;
  while (curr && curr !== document.body) {
    if (window.getComputedStyle(curr).position === 'fixed') return true;
    curr = curr.parentElement;
  }
  return false;
}

/**
 * Tracks DOM anchor rects for any anchored particle scene (featured project cards, etc.).
 * Automatically caches viewport-space rects while pinned so offsets never drift,
 * and document-space rects when unpinned. Zero layout reads occur during scrolling/rAF.
 */
export function createAnchorController(
  options: AnchorControllerOptions
): AnchorControllerHandle {
  const {
    selector,
    maxAnchors,
    getWorldBounds,
    onTransforms,
    onHoverChange,
    onProgressChange,
  } = options;
  let disposed = false;
  let cachedRects: DocumentRect[] = [];
  let cachedPinnedFlags: boolean[] = [];
  let attachedElements: HTMLElement[] = [];
  let externalTranslateX = 0;
  let externalTranslateY = 0;
  let resizeObserver: ResizeObserver | null = null;
  const cleanups: (() => void)[] = [];

  const detachElementListeners = () => {
    for (const cleanup of cleanups) cleanup();
    cleanups.length = 0;
    resizeObserver?.disconnect();
    resizeObserver = null;
    attachedElements = [];
  };

  const syncScroll = () => {
    if (disposed || cachedRects.length === 0) return;
    const bounds = getWorldBounds();
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const viewRects = cachedRects.map((rect, idx) =>
      cachedPinnedFlags[idx]
        ? {
            top: rect.top + externalTranslateY,
            left: rect.left + externalTranslateX,
            width: rect.width,
            height: rect.height,
          }
        : {
            top: rect.top - scrollY + externalTranslateY,
            left: rect.left - scrollX + externalTranslateX,
            width: rect.width,
            height: rect.height,
          }
    );
    const frame = computeAnchorUniformsFromRects(
      viewRects,
      0,
      0,
      window.innerWidth,
      window.innerHeight,
      bounds.width,
      bounds.height,
      maxAnchors
    );
    onTransforms(frame);
  };

  const attachElementListeners = (elements: HTMLElement[]) => {
    detachElementListeners();
    attachedElements = elements;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => measure());
      for (const el of elements) resizeObserver.observe(el);
    }

    elements.forEach((el, index) => {
      const onEnter = () => onHoverChange(index, true);
      const onLeave = () => onHoverChange(index, false);
      const onFocusIn = () => onHoverChange(index, true);
      const onFocusOut = () => onHoverChange(index, false);

      el.addEventListener('pointerenter', onEnter);
      el.addEventListener('pointerleave', onLeave);
      el.addEventListener('focusin', onFocusIn);
      el.addEventListener('focusout', onFocusOut);

      const imgs = Array.from(el.querySelectorAll('img'));
      for (const img of imgs) {
        if (!img.complete) {
          const onImgLoad = () => measure();
          img.addEventListener('load', onImgLoad, { once: true });
          cleanups.push(() => img.removeEventListener('load', onImgLoad));
        }
      }

      cleanups.push(() => {
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointerleave', onLeave);
        el.removeEventListener('focusin', onFocusIn);
        el.removeEventListener('focusout', onFocusOut);
      });
    });
  };

  const measure = () => {
    if (disposed) return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(selector)).slice(
      0,
      maxAnchors
    );
    const sameNodes =
      nodes.length === attachedElements.length &&
      nodes.every((n, idx) => n === attachedElements[idx]);
    if (!sameNodes) attachElementListeners(nodes);

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    cachedPinnedFlags = nodes.map((el) => isInsideFixedPin(el));
    cachedRects = nodes.map((el, idx) => {
      const r = el.getBoundingClientRect();
      const valid =
        Number.isFinite(r.left) &&
        Number.isFinite(r.top) &&
        Number.isFinite(r.width) &&
        Number.isFinite(r.height) &&
        r.width > 0 &&
        r.height > 0;
      if (!valid) {
        onProgressChange?.(idx, 1, true);
        return { top: 0, left: 0, width: 0, height: 0 };
      }
      const baseLeft = r.left - externalTranslateX;
      const baseTop = r.top - externalTranslateY;
      return cachedPinnedFlags[idx]
        ? { top: baseTop, left: baseLeft, width: r.width, height: r.height }
        : {
            top: baseTop + scrollY,
            left: baseLeft + scrollX,
            width: r.width,
            height: r.height,
          };
    });
    syncScroll();
  };

  const onExternalAnchorActive = (event: Event) => {
    if (disposed) return;
    const detail = (event as CustomEvent<{ selector?: string; index?: number; active?: boolean }>).detail;
    if (!detail || detail.selector !== selector || typeof detail.index !== 'number') return;
    onHoverChange(detail.index, Boolean(detail.active));
  };
  const onExternalAnchorProgress = (event: Event) => {
    if (disposed || !onProgressChange) return;
    const detail = (
      event as CustomEvent<{
        selector?: string;
        index?: number;
        progress?: number;
        instant?: boolean;
      }>
    ).detail;
    if (
      !detail ||
      detail.selector !== selector ||
      typeof detail.index !== 'number' ||
      typeof detail.progress !== 'number'
    ) {
      return;
    }
    onProgressChange(detail.index, detail.progress, Boolean(detail.instant));
  };
  const onExternalTranslate = (event: Event) => {
    if (disposed) return;
    const detail = (event as CustomEvent<{ selector?: string; x?: number; y?: number }>).detail;
    if (!detail || detail.selector !== selector) return;
    externalTranslateX = typeof detail.x === 'number' && Number.isFinite(detail.x) ? detail.x : 0;
    externalTranslateY = typeof detail.y === 'number' && Number.isFinite(detail.y) ? detail.y : 0;
    syncScroll();
  };
  const onExternalRemeasure = () => {
    if (!disposed) measure();
  };

  window.addEventListener('stage-anchor-active', onExternalAnchorActive);
  window.addEventListener('stage-anchor-progress', onExternalAnchorProgress);
  window.addEventListener('stage-anchor-translate', onExternalTranslate);
  window.addEventListener('stage-anchor-remeasure', onExternalRemeasure);

  measure();
  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (!disposed) measure();
    });
  }

  return {
    measure,
    syncScroll,
    dispose() {
      disposed = true;
      window.removeEventListener('stage-anchor-active', onExternalAnchorActive);
      window.removeEventListener('stage-anchor-progress', onExternalAnchorProgress);
      window.removeEventListener('stage-anchor-translate', onExternalTranslate);
      window.removeEventListener('stage-anchor-remeasure', onExternalRemeasure);
      detachElementListeners();
      cachedRects = [];
      cachedPinnedFlags = [];
      externalTranslateX = 0;
      externalTranslateY = 0;
    },
  };
}
