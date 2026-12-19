import type { SceneCaptionKey } from '@/lib/particles';
import type { Locale } from '@/types';

export interface ParticleHeroCopy {
  name: string;
  role: string;
  location: string;
  scrollLabel: string;
  fallbackLabel: string;
  captions: Record<SceneCaptionKey, string>;
}

export interface HeroProps {
  locale: Locale;
}
