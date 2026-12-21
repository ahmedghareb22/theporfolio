'use client';

import { ArrowUp } from 'lucide-react';
import { useLenis } from '@/components/providers/SmoothScrollProvider';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

interface BackToTopButtonProps {
  label: string;
  ariaLabel: string;
}

export function BackToTopButton({ label, ariaLabel }: BackToTopButtonProps) {
  const lenis = useLenis();
  const prefersReducedMotion = useReducedMotion();

  const handleClick = () => {
    if (lenis && !prefersReducedMotion) {
      lenis.scrollTo(0, { duration: 1.0 });
      return;
    }
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      className="group inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
    >
      <span>{label}</span>
      <ArrowUp
        className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5"
        aria-hidden="true"
      />
    </button>
  );
}
