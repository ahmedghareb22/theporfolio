'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { ServiceRow } from './ServiceRow';
import { SERVICES_CONFIG } from './services.config';
import type { Locale, Service } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface ServicesAccordionProps {
  services: Service[];
  locale: Locale;
  labels: {
    deliverables: string;
    stack: string;
    startProject: string;
  };
}

export function ServicesAccordion({
  services,
  locale,
  labels,
}: ServicesAccordionProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [openIndex, setOpenIndex] = useState<number>(SERVICES_CONFIG.defaultOpenIndex);
  const prefersReducedMotion = useReducedMotion();

  const digitFormatter = useMemo(
    () => new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }),
    [locale]
  );

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const rows = el.querySelectorAll<HTMLElement>('[data-service-row]');
      if (rows.length === 0) return;

      if (prefersReducedMotion) {
        gsap.set(rows, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        rows,
        { opacity: 0, y: SERVICES_CONFIG.reveal.yOffsetPx },
        {
          opacity: 1,
          y: 0,
          duration: SERVICES_CONFIG.reveal.durationS,
          stagger: SERVICES_CONFIG.reveal.staggerS,
          ease: SERVICES_CONFIG.reveal.ease,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: SERVICES_CONFIG.reveal.scrollStart,
            once: true,
          },
        }
      );
    }, el);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion, services.length]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      const count = services.length;
      if (count === 0) return;

      let nextIndex: number | null = null;
      if (event.key === 'ArrowDown') nextIndex = (index + 1) % count;
      else if (event.key === 'ArrowUp') nextIndex = (index - 1 + count) % count;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = count - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        triggerRefs.current[nextIndex]?.focus();
      }
    },
    [services.length]
  );

  return (
    <div
      ref={listRef}
      className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]"
    >
      {services.map((service, index) => (
        <ServiceRow
          key={service.id}
          service={service}
          index={index}
          isOpen={index === openIndex}
          locale={locale}
          numberLabel={digitFormatter.format(index + 1)}
          prefersReducedMotion={prefersReducedMotion}
          registerButtonRef={(el) => {
            triggerRefs.current[index] = el;
          }}
          onToggle={() => setOpenIndex(index === openIndex ? -1 : index)}
          onKeyDown={(event) => handleKeyDown(event, index)}
          labels={labels}
        />
      ))}
    </div>
  );
}
