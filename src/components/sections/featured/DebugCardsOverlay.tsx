'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Dev-only diagnostic overlay activated via `?debugCards=1`.
 * Displays live per-card assembly progress, assembled flag, measured DOM rect,
 * and stage/section bounds without causing React re-renders.
 */
export function DebugCardsOverlay() {
  const [enabled, setEnabled] = useState(false);
  const preRef = useRef<HTMLPreElement | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('debugCards') === '1') {
      setEnabled(true);
    }
  }, []);

  useEffect(() => {
    if (!enabled || process.env.NODE_ENV === 'production') return;
    let rafId = 0;

    const tick = () => {
      const pre = preRef.current;
      if (pre) {
        const cards = Array.from(
          document.querySelectorAll<HTMLElement>('[data-featured-card]')
        );
        const section = document.getElementById('projects');
        const sectionRect = section?.getBoundingClientRect();
        const stage = document.documentElement.dataset.stage ?? 'unset';
        const lines: string[] = [
          `stage=${stage} scrollY=${Math.round(window.scrollY)} vp=${window.innerWidth}x${window.innerHeight}`,
          sectionRect
            ? `#projects top=${Math.round(sectionRect.top)} h=${Math.round(sectionRect.height)}`
            : '#projects missing',
        ];
        cards.forEach((card, idx) => {
          const r = card.getBoundingClientRect();
          const prog = card.dataset.cardProgress ?? '?';
          const assembled = card.dataset.assembled ?? '?';
          const revealed = card.dataset.revealed ?? '?';
          lines.push(
            `card[${idx + 1}] p=${prog} asm=${assembled} rev=${revealed} rect=(${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)})`
          );
        });
        pre.textContent = lines.join('\n');
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [enabled]);

  if (!enabled || process.env.NODE_ENV === 'production') return null;

  return (
    <pre
      ref={preRef}
      data-debug-cards=""
      className="pointer-events-none fixed bottom-3 left-3 z-50 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)]/90 px-3 py-2 font-mono text-[11px] leading-relaxed text-[var(--text-primary)] backdrop-blur-sm"
    />
  );
}
