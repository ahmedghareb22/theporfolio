import {
  getCaptionOpacity,
  getIdentityOpacity,
  PARTICLES_CONFIG,
  type SceneDefinition,
  type SceneId,
  type StackLayoutResult,
} from '@/lib/particles';
import { smoothstep } from '@/lib/particles/seeded-random';

export interface OverlayDomCache {
  identity: HTMLElement | null;
  scrollHint: HTMLElement | null;
  liveRegion: HTMLElement | null;
  captions: Map<SceneId, HTMLElement>;
  stackLabelsLayer: HTMLElement | null;
  stackLabelEls: Map<string, HTMLElement>;
  lastAnnouncedId: SceneId | null;
  announceTimer: number;
}

/** Caches hero overlay elements once on mount to avoid per-frame DOM queries. */
export function collectHeroOverlay(stage: HTMLElement): OverlayDomCache {
  const identity = stage.querySelector<HTMLElement>('[data-hero-identity]');
  const scrollHint = stage.querySelector<HTMLElement>('[data-hero-scroll-hint]');
  const liveRegion = stage.querySelector<HTMLElement>('[data-hero-live]');
  const captions = new Map<SceneId, HTMLElement>();

  stage.querySelectorAll<HTMLElement>('[data-caption-id]').forEach((el) => {
    const id = el.dataset.captionId as SceneId | undefined;
    if (id) captions.set(id, el);
  });

  const stackLabelsLayer = stage.querySelector<HTMLElement>('[data-stack-labels]');
  const stackLabelEls = new Map<string, HTMLElement>();

  stage.querySelectorAll<HTMLElement>('[data-stack-label]').forEach((el) => {
    const id = el.dataset.stackLabel;
    if (id) stackLabelEls.set(id, el);
  });

  return {
    identity,
    scrollHint,
    liveRegion,
    captions,
    stackLabelsLayer,
    stackLabelEls,
    lastAnnouncedId: null,
    announceTimer: 0,
  };
}

/** Positions untranslated skill labels under each constellation logo using normalized coordinates. */
export function positionStackLabels(
  cache: OverlayDomCache,
  layout: StackLayoutResult
): void {
  for (const node of layout.nodes) {
    const el = cache.stackLabelEls.get(node.skill.id);
    if (!el) continue;
    el.style.left = `${(node.nx * 100).toFixed(2)}%`;
    el.style.top = `${(node.labelNy * 100).toFixed(2)}%`;
  }
}

/** Cancels any pending debounced aria-live announcement. */
export function disposeHeroOverlay(cache: OverlayDomCache): void {
  window.clearTimeout(cache.announceTimer);
  cache.announceTimer = 0;
}

/** Writes scene caption, identity, scroll-cue opacities, and debounced live-region text. */
export function updateHeroOverlay(
  cache: OverlayDomCache,
  scenes: readonly SceneDefinition[],
  progress: number
): void {
  const identityOpacity = getIdentityOpacity(progress, scenes);
  if (cache.identity) {
    cache.identity.style.opacity = identityOpacity.toFixed(3);
  }
  if (cache.scrollHint) {
    const scrollOpacity = Math.max(0, 1 - progress / 0.06);
    cache.scrollHint.style.opacity = scrollOpacity.toFixed(3);
  }

  let dominantId: SceneId | null = null;
  let dominantOpacity = 0;

  for (const scene of scenes) {
    if (!scene.captionWindow) continue;
    const el = cache.captions.get(scene.id);
    if (!el) continue;
    const opacity = getCaptionOpacity(scene, progress);
    el.style.opacity = opacity.toFixed(3);
    el.style.transform = `translate3d(0, ${((1 - opacity) * 14).toFixed(2)}px, 0)`;
    if (opacity > dominantOpacity) {
      dominantOpacity = opacity;
      dominantId = scene.id;
    }
  }

  if (cache.stackLabelsLayer) {
    const stackScene = scenes.find((scene) => scene.id === 'stack');
    if (stackScene) {
      const fadeIn = smoothstep(
        stackScene.settle - 0.01,
        stackScene.settle + 0.015,
        progress
      );
      const fadeOut =
        1 - smoothstep(stackScene.exit - 0.01, stackScene.exit + 0.02, progress);
      cache.stackLabelsLayer.style.opacity = Math.min(fadeIn, fadeOut).toFixed(3);
    } else {
      cache.stackLabelsLayer.style.opacity = '0';
    }
  }

  if (
    cache.liveRegion &&
    dominantOpacity > 0.65 &&
    dominantId &&
    dominantId !== cache.lastAnnouncedId
  ) {
    const nextId = dominantId;
    const captionEl = cache.captions.get(nextId);
    const nextText = captionEl?.dataset.announceText ?? '';
    window.clearTimeout(cache.announceTimer);
    cache.announceTimer = window.setTimeout(() => {
      if (cache.liveRegion && nextText) {
        cache.lastAnnouncedId = nextId;
        cache.liveRegion.textContent = nextText;
      }
    }, PARTICLES_CONFIG.scroll.captionAnnounceDebounceMs);
  }
}
