import { cn } from '@/lib/utils';

interface SectionPlaceholderProps {
  id: string;
  index: string;
  heading: string;
  kickerSuffix?: string;
  isHero?: boolean;
  hasBottomBorder?: boolean;
}

export function SectionPlaceholder({
  id,
  index,
  heading,
  kickerSuffix,
  isHero = false,
  hasBottomBorder = true,
}: SectionPlaceholderProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        'section-space',
        hasBottomBorder && 'border-b border-[var(--border-hairline)]',
        isHero && 'pt-[calc(var(--header-height)+var(--section-py))]'
      )}
    >
      <div className="container-shell">
        <p
          className={cn(
            'text-xs font-medium tabular-nums',
            isHero ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
          )}
        >
          {kickerSuffix ? `${index} · ${kickerSuffix}` : index}
        </p>
        {isHero ? (
          <h1 id={headingId} className="type-hero mt-4 text-[var(--text-primary)]">
            {heading}
          </h1>
        ) : (
          <h2 id={headingId} className="type-h2 mt-3 text-[var(--text-primary)]">
            {heading}
          </h2>
        )}
      </div>
    </section>
  );
}
