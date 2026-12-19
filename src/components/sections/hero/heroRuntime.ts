import {
  getCaptionOpacity,
  getIdentityOpacity,
  PARTICLE_SCENES,
  PARTICLES_CONFIG,
} from '@/lib/particles';
import type { SceneId } from '@/lib/particles';

export interface OverlayDomCache {
  identity: HTMLElement | null;
  scrollHint: HTMLElement | null;
  captions: Map<SceneId, HTMLElement>;
}

/** Caches hero overlay elements once on mount to avoid per-frame DOM queries. */
export function collectHeroOverlay(stage: HTMLElement): OverlayDomCache {
  const identity = stage.querySelector<HTMLElement>('[data-hero-identity]');
  const scrollHint = stage.querySelector<HTMLElement>('[data-hero-scroll-hint]');
  const captions = new Map<SceneId, HTMLElement>();

  stage.querySelectorAll<HTMLElement>('[data-caption-id]').forEach((el) => {
    const id = el.dataset.captionId as SceneId | undefined;
    if (id) captions.set(id, el);
  });

  return { identity, scrollHint, captions };
}

/** Writes scene caption, identity, and scroll-cue opacities imperatively. */
export function updateHeroOverlay(cache: OverlayDomCache, progress: number): void {
  const identityOpacity = getIdentityOpacity(progress, PARTICLE_SCENES);

  if (cache.identity) {
    cache.identity.style.opacity = identityOpacity.toFixed(3);
  }

  if (cache.scrollHint) {
    const scrollOpacity = Math.max(0, 1 - progress / 0.1);
    cache.scrollHint.style.opacity = scrollOpacity.toFixed(3);
  }

  for (const scene of PARTICLE_SCENES) {
    if (!scene.captionWindow) continue;
    const el = cache.captions.get(scene.id);
    if (!el) continue;
    const opacity = getCaptionOpacity(scene, progress);
    el.style.opacity = opacity.toFixed(3);
    el.style.transform = `translate3d(0, ${((1 - opacity) * 14).toFixed(2)}px, 0)`;
  }
}

export interface AdaptiveMonitor {
  sample: (frameTimeMs: number) => void;
  reset: () => void;
}

/**
 * Monitors sustained frame times and triggers a single quality reduction if
 * average frame duration stays above the configured threshold for the window.
 */
export function createAdaptiveMonitor(onDegrade: () => void): AdaptiveMonitor {
  const { frameTimeThresholdMs, sustainedWindowMs } = PARTICLES_CONFIG.adaptiveQuality;
  let elapsedOverMs = 0;
  let emaMs = 16.67;
  let triggered = false;

  return {
    sample(frameTimeMs: number) {
      if (triggered || frameTimeMs <= 0) return;
      emaMs = emaMs * 0.9 + frameTimeMs * 0.1;

      if (emaMs > frameTimeThresholdMs) {
        elapsedOverMs += frameTimeMs;
        if (elapsedOverMs >= sustainedWindowMs) {
          triggered = true;
          onDegrade();
        }
      } else {
        elapsedOverMs = Math.max(0, elapsedOverMs - frameTimeMs * 0.5);
      }
    },
    reset() {
      elapsedOverMs = 0;
    },
  };
}

/**
 * Schedules the next animation callback after software WebGL finishes rasterizing.
 * Returns a cleanup function that clears any pending timer and deletes any
 * outstanding WebGLSync object so `dispose()` cannot leak GPU sync handles.
 */
export function scheduleAfterDraw(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  callback: () => void
): () => void {
  const { fencePollMs, framePauseMs } = PARTICLES_CONFIG.softwareGl;
  let timerId = 0;
  let cancelled = false;
  let activeSync: WebGLSync | null = null;

  const deleteActiveSync = () => {
    if (
      activeSync &&
      typeof WebGL2RenderingContext !== 'undefined' &&
      gl instanceof WebGL2RenderingContext
    ) {
      gl.deleteSync(activeSync);
      activeSync = null;
    }
  };

  if (
    typeof WebGL2RenderingContext !== 'undefined' &&
    gl instanceof WebGL2RenderingContext
  ) {
    activeSync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();

    const poll = () => {
      if (cancelled) return;
      if (!activeSync) {
        timerId = window.setTimeout(() => {
          if (!cancelled) callback();
        }, framePauseMs);
        return;
      }

      const status = gl.getSyncParameter(activeSync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        timerId = window.setTimeout(poll, fencePollMs);
      } else {
        deleteActiveSync();
        timerId = window.setTimeout(() => {
          if (!cancelled) callback();
        }, framePauseMs);
      }
    };

    timerId = window.setTimeout(poll, fencePollMs);
  } else {
    timerId = window.setTimeout(() => {
      if (!cancelled) callback();
    }, framePauseMs);
  }

  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
    deleteActiveSync();
  };
}
