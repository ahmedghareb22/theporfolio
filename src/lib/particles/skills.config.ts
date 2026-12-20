import {
  siCss,
  siGsap,
  siHtml5,
  siJavascript,
  siNextdotjs,
  siPrisma,
  siReact,
  siRedux,
  siSupabase,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
} from 'simple-icons';

export type SkillTier = 'core' | 'secondary';

interface SkillLogoBase {
  id: string;
  /** Unlocalized technology display name (identical in EN and AR) */
  label: string;
  /** Export name in `simple-icons` (CC0 path data) or custom badge key */
  simpleIconKey: string;
  /** Importance tier driving constellation size and mild point-budget multiplier */
  tier: SkillTier;
  /** Brand hex color (with leading #) preserved for future tinting or UI */
  brandHex: string;
}

export interface SvgSkillLogoItem extends SkillLogoBase {
  kind: 'svg';
  /** SVG path data for a 24x24 viewBox */
  svgPath: string;
  /** Optional SVG fill rule (defaults to nonzero) */
  fillRule?: CanvasFillRule;
}

export interface BadgeSkillLogoItem extends SkillLogoBase {
  kind: 'badge';
  /** Short knocked-out glyph label rendered inside the rounded-square badge */
  badgeText: string;
}

export type SkillLogoItem = SvgSkillLogoItem | BadgeSkillLogoItem;

/**
 * Default 12-skill constellation list (7 core, 5 secondary).
 * Kept as pure data so `scenes.config.ts` and a future Admin Dashboard can drive it.
 */
export const SKILL_LOGOS: readonly SkillLogoItem[] = [
  { id: 'html', kind: 'svg', label: 'HTML', simpleIconKey: 'siHtml5', tier: 'core', svgPath: siHtml5.path, brandHex: `#${siHtml5.hex}` },
  { id: 'css', kind: 'svg', label: 'CSS', simpleIconKey: 'siCss', tier: 'core', svgPath: siCss.path, brandHex: `#${siCss.hex}` },
  { id: 'javascript', kind: 'svg', label: 'JavaScript', simpleIconKey: 'siJavascript', tier: 'core', svgPath: siJavascript.path, brandHex: `#${siJavascript.hex}` },
  { id: 'typescript', kind: 'svg', label: 'TypeScript', simpleIconKey: 'siTypescript', tier: 'core', svgPath: siTypescript.path, brandHex: `#${siTypescript.hex}` },
  { id: 'react', kind: 'svg', label: 'React', simpleIconKey: 'siReact', tier: 'core', svgPath: siReact.path, brandHex: `#${siReact.hex}` },
  { id: 'nextjs', kind: 'svg', label: 'Next.js', simpleIconKey: 'siNextdotjs', tier: 'core', svgPath: siNextdotjs.path, brandHex: `#${siNextdotjs.hex}` },
  { id: 'tailwind', kind: 'svg', label: 'Tailwind CSS', simpleIconKey: 'siTailwindcss', tier: 'core', svgPath: siTailwindcss.path, brandHex: `#${siTailwindcss.hex}` },
  { id: 'redux', kind: 'svg', label: 'Redux', simpleIconKey: 'siRedux', tier: 'secondary', svgPath: siRedux.path, brandHex: `#${siRedux.hex}` },
  { id: 'gsap', kind: 'svg', label: 'GSAP', simpleIconKey: 'siGsap', tier: 'secondary', svgPath: siGsap.path, brandHex: `#${siGsap.hex}` },
  { id: 'threejs', kind: 'svg', label: 'Three.js', simpleIconKey: 'siThreedotjs', tier: 'secondary', svgPath: siThreedotjs.path, brandHex: `#${siThreedotjs.hex}` },
  { id: 'supabase', kind: 'svg', label: 'Supabase', simpleIconKey: 'siSupabase', tier: 'secondary', svgPath: siSupabase.path, brandHex: `#${siSupabase.hex}` },
  { id: 'prisma', kind: 'svg', label: 'Prisma', simpleIconKey: 'siPrisma', tier: 'secondary', svgPath: siPrisma.path, brandHex: `#${siPrisma.hex}` },
];

/**
 * Deterministic interleaved grid order mixing core and secondary skills while
 * placing TypeScript, React, Next.js, and Tailwind in the middle rows on both
 * desktop (4x3) and mobile (3x4).
 */
export const STACK_GRID_ORDER: readonly string[] = [
  'html',
  'gsap',
  'css',
  'redux',
  'typescript',
  'react',
  'nextjs',
  'tailwind',
  'supabase',
  'javascript',
  'prisma',
  'threejs',
];

/** Orders skills deterministically according to `STACK_GRID_ORDER`, appending any extras. */
export function orderSkillsForGrid(skills: readonly SkillLogoItem[]): SkillLogoItem[] {
  const rank = new Map<string, number>(
    STACK_GRID_ORDER.map((id, idx) => [id, idx])
  );
  return [...skills].sort(
    (a, b) => (rank.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.id) ?? Number.MAX_SAFE_INTEGER)
  );
}

/** Deterministic cache signature reflecting skill ids, order, tiers, kinds, and icons. */
export function getSkillListSignature(skills: readonly SkillLogoItem[]): string {
  return skills
    .map((s) =>
      s.kind === 'badge'
        ? `${s.id}:${s.tier}:badge:${s.badgeText}`
        : `${s.id}:${s.tier}:${s.simpleIconKey}`
    )
    .join(',');
}
