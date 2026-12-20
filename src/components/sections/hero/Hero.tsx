import { ArrowDown } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { getSiteSettings, getSkillLogos } from '@/lib/data';
import { buildParticleScenes } from '@/lib/particles/scenes.config';
import { HeroCanvasLoader } from './HeroCanvasLoader';
import type { HeroProps, ParticleHeroCopy } from './hero.types';

/**
 * Server Component shell for the scroll-driven WebGL particle hero.
 * Renders the single semantic H1, role, location, visually hidden skills list,
 * scene captions, and static inline SVG grid fallback directly in SSR HTML.
 */
export async function Hero({ locale }: HeroProps) {
  const [settings, skills, t] = await Promise.all([
    getSiteSettings(),
    getSkillLogos(),
    getTranslations({ locale, namespace: 'home.hero' }),
  ]);

  const isRtl = locale === 'ar';
  const name = settings.fullName[locale];
  const role = settings.headline[locale];
  const location = settings.location[locale];

  const copy: ParticleHeroCopy = {
    name,
    role,
    location,
    scrollLabel: t('scrollLabel'),
    fallbackLabel: t('fallbackLabel'),
    skillsSrHeading: t('skillsSrHeading'),
    captions: {
      nameSceneLabel: t('nameSceneLabel', { name, role }),
      dustCaption: t('dustCaption'),
      sphereCaption: t('sphereCaption'),
      dust2Caption: t('dust2Caption'),
      stackCaption: t('stackCaption'),
    },
    skills,
  };

  const scenes = buildParticleScenes();
  const captionScenes = scenes.filter((scene) => scene.captionWindow);

  return (
    <section
      id={SECTION_IDS.HERO}
      aria-label={copy.captions.nameSceneLabel}
      className="relative w-full border-b border-[var(--border-hairline)]"
    >
      {/* Visually hidden skill list for screen readers and SEO */}
      <div className="sr-only">
        <h2>{copy.skillsSrHeading}</h2>
        <ul>
          {skills.map((skill) => (
            <li key={skill.id} dir="ltr">
              {skill.label}
            </li>
          ))}
        </ul>
      </div>

      <div
        data-hero-stage=""
        data-hero-ready="false"
        data-hero-fallback="false"
        className="group/stage hero-particle-stage relative h-[100svh] w-full overflow-hidden [touch-action:pan-y] data-[hero-fallback=true]:flex data-[hero-fallback=true]:h-auto data-[hero-fallback=true]:min-h-[100svh] data-[hero-fallback=true]:flex-col data-[hero-fallback=true]:items-center data-[hero-fallback=true]:justify-center data-[hero-fallback=true]:gap-12 data-[hero-fallback=true]:px-6 data-[hero-fallback=true]:py-28 data-[hero-fallback=true]:text-center"
      >
        <HeroCanvasLoader copy={copy} locale={locale} />

        {/* Single debounced aria-live region updated on scene changes */}
        <p data-hero-live="" aria-live="polite" className="sr-only" />

        {/* Identity micro-copy + single semantic H1 */}
        <div
          data-hero-identity=""
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-between px-6 pt-24 pb-10 text-center transition-opacity duration-300 select-none group-data-[hero-fallback=true]/stage:pointer-events-auto group-data-[hero-fallback=true]/stage:static group-data-[hero-fallback=true]/stage:inset-auto group-data-[hero-fallback=true]/stage:gap-5 group-data-[hero-fallback=true]/stage:p-0 group-data-[hero-fallback=true]/stage:opacity-100 group-data-[hero-fallback=true]/stage:select-text sm:pt-28 sm:pb-12"
        >
          <p className="text-[11px] font-medium tracking-[0.26em] text-[var(--text-secondary)] uppercase sm:text-xs">
            {copy.role}
          </p>
          <h1
            className={`hero-particle-caption font-extrabold text-[var(--text-primary)] transition-opacity duration-300 group-data-[hero-ready=true]/stage:sr-only ${
              isRtl
                ? 'text-[clamp(2.5rem,9.5vw,7.5rem)] leading-[1.2] tracking-normal'
                : 'text-[clamp(2.75rem,10vw,8.25rem)] leading-[0.96] tracking-[-0.04em]'
            }`}
          >
            {copy.name}
          </h1>
          <div className="flex flex-col items-center gap-4">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase sm:text-xs">
              {copy.location}
            </p>
            <div
              data-hero-scroll-hint=""
              className="flex items-center gap-2 text-[10px] font-medium tracking-[0.24em] text-[var(--text-muted)] uppercase group-data-[hero-fallback=true]/stage:hidden"
            >
              <span>{copy.scrollLabel}</span>
              <ArrowDown className="h-3 w-3" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Optional untranslated skill names positioned from constellation layout */}
        <div
          aria-hidden="true"
          data-stack-labels=""
          className="pointer-events-none absolute inset-0 z-10 opacity-0 select-none group-data-[hero-fallback=true]/stage:hidden"
        >
          {skills.map((skill) => (
            <span
              key={skill.id}
              dir="ltr"
              data-stack-label={skill.id}
              className="absolute -translate-x-1/2 pt-1.5 text-[10px] font-medium tracking-[0.06em] whitespace-nowrap text-[var(--text-secondary)] [text-shadow:0_1px_10px_var(--bg-canvas)] sm:text-[11px]"
            >
              {skill.label}
            </span>
          ))}
        </div>

        {/* Scene captions crossfaded by ScrollTrigger (hidden in fallback; skills use grid below) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 text-center select-none group-data-[hero-fallback=true]/stage:hidden"
        >
          {captionScenes.map((scene) => {
            const isBottom = scene.captionAnchor === 'bottom';
            const captionText =
              scene.captionKey === 'handoffLabel'
                ? ''
                : copy.captions[scene.captionKey];

            return (
              <div
                key={scene.id}
                data-caption-id={scene.id}
                data-caption-anchor={scene.captionAnchor ?? 'center'}
                data-announce-text={captionText}
                className={`hero-particle-caption absolute opacity-0 ${
                  isBottom
                    ? 'inset-x-0 bottom-[10%] mx-auto max-w-[36ch] px-6 [text-shadow:0_2px_18px_var(--bg-canvas),0_0_8px_var(--bg-canvas)]'
                    : 'max-w-lg'
                }`}
              >
                <p
                  className={
                    isBottom
                      ? 'text-[clamp(1.0625rem,2.1vw,1.375rem)] leading-relaxed font-medium tracking-tight text-[var(--text-primary)]'
                      : 'text-[clamp(1.125rem,2.4vw,1.625rem)] font-medium tracking-tight text-[var(--text-primary)]'
                  }
                >
                  {captionText}
                </p>
              </div>
            );
          })}
        </div>

        {/* Reduced-motion / no-WebGL static grid of inline SVG skill logos */}
        <div className="hidden w-full max-w-3xl flex-col items-center gap-8 border-t border-[var(--border-hairline)] pt-10 group-data-[hero-fallback=true]/stage:flex">
          <p className="text-xs font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
            {copy.skillsSrHeading}
          </p>
          <ul className="grid w-full grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
            {skills.map((skill) => (
              <li
                key={skill.id}
                className="flex flex-col items-center gap-2.5 text-center"
              >
                {skill.kind === 'badge' ? (
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-9 w-9 opacity-85"
                  >
                    <defs>
                      <mask id={`badge-mask-${skill.id}`}>
                        <rect width="24" height="24" fill="#ffffff" />
                        <text
                          x="12"
                          y="12.6"
                          fill="#000000"
                          fontSize="10.8"
                          fontWeight="800"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontFamily="var(--font-display-en), system-ui, sans-serif"
                        >
                          {skill.badgeText}
                        </text>
                      </mask>
                    </defs>
                    <rect
                      width="24"
                      height="24"
                      rx="2.9"
                      fill="var(--text-primary)"
                      mask={`url(#badge-mask-${skill.id})`}
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-9 w-9 fill-[var(--text-primary)] opacity-85"
                  >
                    <path d={skill.svgPath} />
                  </svg>
                )}
                <span dir="ltr" className="text-sm font-semibold text-[var(--text-primary)]">
                  {skill.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
