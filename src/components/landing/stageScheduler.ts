import { PARTICLES_CONFIG } from '@/lib/particles';

/** Schedules non-blocking idle work via `requestIdleCallback` with `setTimeout` fallback. */
export function scheduleIdleTask(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    const timerId = globalThis.setTimeout(callback, 120);
    return () => globalThis.clearTimeout(timerId);
  }
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (handle: number) => void;
  };
  if (typeof win.requestIdleCallback === 'function') {
    const id = win.requestIdleCallback(callback, { timeout: 600 });
    return () => win.cancelIdleCallback?.(id);
  }
  const timerId = globalThis.setTimeout(callback, 120);
  return () => globalThis.clearTimeout(timerId);
}

export interface AdaptiveMonitor {
  sample: (frameTimeMs: number) => void;
  reset: () => void;
}

/** Adaptive frame-time monitor with one-shot recovery after sustained headroom. */
export function createAdaptiveMonitor(
  onDegrade: () => void,
  onRecover?: () => void
): AdaptiveMonitor {
  const {
    frameTimeThresholdMs,
    sustainedWindowMs,
    recoveryFrameTimeThresholdMs,
    recoveryWindowMs,
    recoveryCooldownMs,
  } = PARTICLES_CONFIG.adaptiveQuality;
  let elapsedOverMs = 0;
  let elapsedHealthyMs = 0;
  let cooldownRemainingMs = 0;
  let emaMs = 16.67;
  let degraded = false;
  let hasRecovered = false;

  return {
    sample(frameTimeMs: number) {
      if (frameTimeMs <= 0) return;
      emaMs = emaMs * 0.9 + frameTimeMs * 0.1;

      if (cooldownRemainingMs > 0) {
        cooldownRemainingMs = Math.max(0, cooldownRemainingMs - frameTimeMs);
        return;
      }

      if (!degraded) {
        if (emaMs > frameTimeThresholdMs) {
          elapsedOverMs += frameTimeMs;
          if (elapsedOverMs >= sustainedWindowMs) {
            degraded = true;
            elapsedOverMs = 0;
            elapsedHealthyMs = 0;
            onDegrade();
          }
        } else {
          elapsedOverMs = Math.max(0, elapsedOverMs - frameTimeMs * 0.5);
        }
        return;
      }

      if (hasRecovered || !onRecover) return;

      if (emaMs <= recoveryFrameTimeThresholdMs) {
        elapsedHealthyMs += frameTimeMs;
        if (elapsedHealthyMs >= recoveryWindowMs) {
          degraded = false;
          hasRecovered = true;
          elapsedOverMs = 0;
          elapsedHealthyMs = 0;
          cooldownRemainingMs = recoveryCooldownMs;
          onRecover();
        }
      } else {
        elapsedHealthyMs = Math.max(0, elapsedHealthyMs - frameTimeMs * 0.5);
      }
    },
    reset() {
      elapsedOverMs = 0;
      elapsedHealthyMs = 0;
    },
  };
}

/**
 * Schedules the next animation callback after software WebGL finishes rasterizing.
 * Clears pending timers and deletes WebGLSync handles on cleanup.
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
