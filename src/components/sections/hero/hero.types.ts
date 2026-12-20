import type { SkillLogoItem } from '@/lib/particles/skills.config';
import type { Locale } from '@/types';

export interface ParticleHeroCopy {
  name: string;
  role: string;
  location: string;
  scrollLabel: string;
  fallbackLabel: string;
  skillsSrHeading: string;
  captions: {
    nameSceneLabel: string;
    dustCaption: string;
    sphereCaption: string;
    dust2Caption: string;
    stackCaption: string;
  };
  skills: readonly SkillLogoItem[];
}

export interface HeroProps {
  locale: Locale;
}
