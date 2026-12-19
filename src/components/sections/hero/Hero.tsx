import { ArrowDown } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { getSiteSettings } from '@/lib/data';
import { PARTICLE_SCENES } from '@/lib/particles/scenes.config';
import { HeroCanvasLoader } from './HeroCanvasLoader';
import type { HeroProps, ParticleHeroCopy } from './hero.types';

/**
 * Server Component shell for the scroll-driven WebGL particle hero.
 * Renders the single semantic H1, role, location, and scene captions directly
 * in SSR HTML (outside the ssr:false canvas boundary) for zero-flash SEO and accessibility.
 */
export async function Hero({ locale }: HeroProps) {
  const [settings, t] = await Promise.all([
    getSiteSettings(),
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
    captions: {
      nameSceneLabel: t('nameSceneLabel', { name, role }),
      dustCaption: t('dustCaption'),
      sphereCaption: t('sphereCaption'),
    },
  };

  const captionScenes = PARTICLE_SCENES.filter((scene) => scene.captionWindow);

  return (
    <section
      id={SECTION_IDS.HERO}
      aria-label={copy.captions.nameSceneLabel}
      className="relative w-full border-b border-[var(--border-hairline)]"
    >
      <div
        data-hero-stage=""
        data-hero-ready="false"
        data-hero-fallback="false"
        className="group/stage hero-particle-stage relative h-[100svh] w-full overflow-hidden [touch-action:pan-y] data-[hero-fallback=true]:flex data-[hero-fallback=true]:h-auto data-[hero-fallback=true]:min-h-[100svh] data-[hero-fallback=true]:flex-col data-[hero-fallback=true]:items-center data-[hero-fallback=true]:justify-center data-[hero-fallback=true]:gap-12 data-[hero-fallback=true]:px-6 data-[hero-fallback=true]:py-28 data-[hero-fallback=true]:text-center"
      >
        <HeroCanvasLoader copy={copy} locale={locale} />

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
              className="flex items-center gap-2 text-[10px] font-medium tracking-[0.24em] text-[var(--text-muted)] uppercase group-data-[hero-fallback=true]/stage:opacity-100"
            >
              <span>{copy.scrollLabel}</span>
              <ArrowDown className="h-3 w-3" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Scene captions crossfaded by ScrollTrigger (or stacked in fallback) */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 text-center select-none group-data-[hero-fallback=true]/stage:pointer-events-auto group-data-[hero-fallback=true]/stage:static group-data-[hero-fallback=true]/stage:inset-auto group-data-[hero-fallback=true]/stage:max-w-xl group-data-[hero-fallback=true]/stage:flex-col group-data-[hero-fallback=true]/stage:gap-6 group-data-[hero-fallback=true]/stage:border-t group-data-[hero-fallback=true]/stage:border-[var(--border-hairline)] group-data-[hero-fallback=true]/stage:p-0 group-data-[hero-fallback=true]/stage:pt-10 group-data-[hero-fallback=true]/stage:select-text">
          {captionScenes.map((scene) => {
            const isBottom = scene.captionAnchor === 'bottom';
            return (
              <p
                key={scene.id}
                data-caption-id={scene.id}
                data-caption-anchor={scene.captionAnchor ?? 'center'}
                aria-live="polite"
                className={`hero-particle-caption absolute font-medium tracking-tight text-[var(--text-primary)] opacity-0 group-data-[hero-fallback=true]/stage:static group-data-[hero-fallback=true]/stage:transform-none group-data-[hero-fallback=true]/stage:text-lg group-data-[hero-fallback=true]/stage:text-[var(--text-secondary)] group-data-[hero-fallback=true]/stage:opacity-100 sm:group-data-[hero-fallback=true]/stage:text-xl ${
                  isBottom
                    ? 'inset-x-0 bottom-[10%] mx-auto max-w-[36ch] px-6 text-[clamp(1.0625rem,2.1vw,1.375rem)] leading-relaxed [text-shadow:0_2px_18px_var(--bg-canvas),0_0_8px_var(--bg-canvas)]'
                    : 'max-w-lg text-[clamp(1.125rem,2.4vw,1.625rem)]'
                }`}
              >
                {copy.captions[scene.captionKey]}
              </p>
            );
          })}
        </div>
      </div>
    </section>
  );
}
