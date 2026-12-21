import Image from 'next/image';
import { useId } from 'react';
import { hashString } from '@/lib/particles/seeded-random';
import { cn } from '@/lib/utils';
import type { Locale, ProjectImage, ProjectPattern } from '@/types';

const REMOTE_BLUR_DATA_URL =
  'data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2210%22%3E%3Crect width=%2216%22 height=%2210%22 fill=%22%231c1e1a%22/%3E%3C/svg%3E';

const DEFAULT_SIZES = '(max-width: 768px) 100vw, (max-width: 1280px) 60vw, 800px';

interface ProjectVisualProps {
  image: ProjectImage;
  title: string;
  locale: Locale;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Compact mode slightly tightens typography and browser bar for hover previews. */
  compact?: boolean;
}

function renderPatternGeometry(pattern: ProjectPattern) {
  switch (pattern) {
    case 'grid':
      return (
        <path
          d="M 40 0 L 0 0 0 40"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
      );
    case 'dots':
      return <circle cx="14" cy="14" r="2.6" fill="rgba(255,255,255,0.28)" />;
    case 'waves':
      return (
        <path
          d="M 0 18 Q 20 4, 40 18 T 80 18"
          fill="none"
          stroke="rgba(255,255,255,0.24)"
          strokeWidth="1.5"
        />
      );
    case 'lines':
      return (
        <line
          x1="0"
          y1="24"
          x2="24"
          y2="0"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.25"
        />
      );
  }
}

function patternTileSize(pattern: ProjectPattern): { w: number; h: number } {
  switch (pattern) {
    case 'grid':
      return { w: 40, h: 40 };
    case 'dots':
      return { w: 28, h: 28 };
    case 'waves':
      return { w: 80, h: 36 };
    case 'lines':
      return { w: 24, h: 24 };
  }
}

export function ProjectVisual({
  image,
  title,
  locale,
  className,
  sizes = DEFAULT_SIZES,
  priority = false,
  compact = false,
}: ProjectVisualProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  if (image.kind === 'remote') {
    return (
      <div
        className={cn(
          'relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)]',
          className
        )}
      >
        <Image
          src={image.src}
          alt={image.alt[locale]}
          width={image.width}
          height={image.height}
          sizes={sizes}
          placeholder="blur"
          blurDataURL={REMOTE_BLUR_DATA_URL}
          loading={priority ? undefined : 'lazy'}
          priority={priority}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const hash = hashString(image.seed);
  const angleRad = ((hash % 180) * Math.PI) / 180;
  const x1 = `${Math.round(50 - Math.cos(angleRad) * 50)}%`;
  const y1 = `${Math.round(50 - Math.sin(angleRad) * 50)}%`;
  const x2 = `${Math.round(50 + Math.cos(angleRad) * 50)}%`;
  const y2 = `${Math.round(50 + Math.sin(angleRad) * 50)}%`;
  const shiftX = hash % 24;
  const shiftY = (hash >>> 5) % 24;
  const tile = patternTileSize(image.pattern);

  const gradId = `pv-grad-${reactId}`;
  const patId = `pv-pat-${reactId}`;
  const scrimId = `pv-scrim-${reactId}`;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex flex-col overflow-hidden rounded-xl border border-white/15 select-none',
        className
      )}
    >
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        focusable="false"
      >
        <defs>
          <linearGradient id={gradId} x1={x1} y1={y1} x2={x2} y2={y2}>
            <stop offset="0%" stopColor={image.from} />
            <stop offset="100%" stopColor={image.to} />
          </linearGradient>
          <pattern
            id={patId}
            width={tile.w}
            height={tile.h}
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${shiftX} ${shiftY})`}
          >
            {renderPatternGeometry(image.pattern)}
          </pattern>
          <linearGradient id={scrimId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(0,0,0,0.08)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.34)" />
          </linearGradient>
        </defs>
        <rect width="800" height="500" fill={`url(#${gradId})`} />
        <rect width="800" height="500" fill={`url(#${patId})`} />
        <rect width="800" height="500" fill={`url(#${scrimId})`} />
      </svg>

      {/* Faux browser bar */}
      <div
        className={cn(
          'relative z-10 flex items-center gap-1.5 border-b border-white/15 bg-black/20 backdrop-blur-[2px]',
          compact ? 'px-3 py-2' : 'px-4 py-3'
        )}
      >
        <span
          className={cn(
            'rounded-full bg-white/60',
            compact ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5'
          )}
        />
        <span
          className={cn(
            'rounded-full bg-white/40',
            compact ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5'
          )}
        />
        <span
          className={cn(
            'rounded-full bg-white/25',
            compact ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5'
          )}
        />
      </div>

      {/* Large faded project name */}
      <div
        className={cn(
          'relative z-10 flex flex-1 items-end',
          compact ? 'p-4' : 'p-6 sm:p-8 lg:p-10'
        )}
      >
        <span
          className={cn(
            'font-[family-name:var(--font-active-display)] font-extrabold text-white/35',
            locale === 'ar' ? 'leading-[1.15] tracking-normal' : 'leading-[0.94] tracking-[-0.03em]',
            compact
              ? 'line-clamp-2 text-[clamp(1.75rem,3vw,2.5rem)]'
              : 'line-clamp-2 text-[clamp(2.25rem,6vw,5.25rem)]'
          )}
        >
          {title}
        </span>
      </div>
    </div>
  );
}
