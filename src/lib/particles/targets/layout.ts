import { PARTICLES_CONFIG } from '../particles.config';
import { createSeededRandom, hashString } from '../seeded-random';
import {
  getSkillListSignature,
  orderSkillsForGrid,
  type SkillLogoItem,
} from '../skills.config';
import { computeHeaderInsetWorld } from './headerInset';
import type { WorldBounds } from '../particles.types';

export interface SkillLayoutNode {
  skill: SkillLogoItem;
  x: number;
  y: number;
  size: number;
  radius: number;
  /** Normalized horizontal center [0..1] for DOM overlay labels */
  nx: number;
  /** Normalized vertical center [0..1] from top for DOM overlay labels */
  ny: number;
  /** Normalized label top coordinate [0..1] right below the logo */
  labelNy: number;
}

export interface StackSafeRect {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
}

export interface StackLayoutResult {
  nodes: SkillLayoutNode[];
  safeRect: StackSafeRect;
  minGapRatio: number;
  headerInsetWorld: number;
}

interface MutableNode {
  skill: SkillLogoItem;
  x: number;
  y: number;
  size: number;
  radius: number;
}

function clampToSafe(node: MutableNode, safe: StackSafeRect, labelAllowance: number): void {
  node.x = Math.max(safe.minX + node.radius, Math.min(safe.maxX - node.radius, node.x));
  node.y = Math.max(
    safe.minY + node.radius + labelAllowance,
    Math.min(safe.maxY - node.radius, node.y)
  );
}

function requiredCenterDistance(a: MutableNode, b: MutableNode, gapRatio: number): number {
  return a.radius + b.radius + Math.max(a.size, b.size) * gapRatio;
}

function relaxGapOnly(
  nodes: MutableNode[],
  safe: StackSafeRect,
  gapRatio: number,
  labelAllowance: number,
  rand: () => number
): boolean {
  const { relaxIterations, relaxPushFactor } = PARTICLES_CONFIG.stack;

  for (let iter = 0; iter < relaxIterations; iter += 1) {
    let moved = false;
    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      if (!a) continue;
      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        if (!b) continue;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy);
        const minDist = requiredCenterDistance(a, b, gapRatio);
        if (dist < minDist) {
          moved = true;
          if (dist < 1e-4) {
            const angle = rand() * Math.PI * 2;
            dx = Math.cos(angle);
            dy = Math.sin(angle);
            dist = 1;
          }
          const push = (minDist - dist) * relaxPushFactor;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }
    for (const node of nodes) {
      clampToSafe(node, safe, labelAllowance);
    }
    if (!moved) break;
  }

  for (let i = 0; i < nodes.length; i += 1) {
    const a = nodes[i];
    if (!a) continue;
    for (let j = i + 1; j < nodes.length; j += 1) {
      const b = nodes[j];
      if (!b) continue;
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      if (dist + 1e-4 < requiredCenterDistance(a, b, gapRatio)) return false;
    }
  }
  return true;
}

function buildStaggeredSlots(
  count: number,
  cols: number,
  rows: number,
  safe: StackSafeRect,
  maxRadius: number,
  labelAllowance: number
): { slots: { x: number; y: number }[]; cellW: number; cellH: number } {
  const stagger = PARTICLES_CONFIG.stack.staggerFraction;
  const xMin = safe.minX + maxRadius;
  const xMax = safe.maxX - maxRadius;
  const yMin = safe.minY + maxRadius + labelAllowance;
  const yMax = safe.maxY - maxRadius;
  const spanW = Math.max(0.1, xMax - xMin);
  const spanH = Math.max(0.1, yMax - yMin);

  const cellW = cols > 1 ? spanW / (cols - 1 + stagger) : spanW;
  const cellH = rows > 1 ? spanH / (rows - 1) : spanH;
  const slots: { x: number; y: number }[] = [];

  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const rowOffset = row % 2 === 1 ? stagger * cellW : 0;
    const x = cols > 1 ? xMin + col * cellW + rowOffset : (xMin + xMax) * 0.5;
    const y = rows > 1 ? yMax - row * cellH : (yMin + yMax) * 0.5;
    slots.push({ x, y });
  }
  return { slots, cellW, cellH };
}

/**
 * Pure deterministic jittered staggered-grid constellation layout (desktop 4x3,
 * mobile 3x4, odd rows offset by half a cell) bounded between the fixed site
 * header inset and bottom caption zone, with gap-only relaxation and 80% shrink floor.
 */
export function computeSkillConstellationLayout(
  skills: readonly SkillLogoItem[],
  bounds: WorldBounds,
  aspect: number,
  seed: number = PARTICLES_CONFIG.seed,
  headerHeightPx: number = PARTICLES_CONFIG.heroHeaderFallbackPx,
  viewportHeightPx: number = PARTICLES_CONFIG.defaultViewportHeightPx
): StackLayoutResult {
  const cfg = PARTICLES_CONFIG.stack;
  const gapRatio = PARTICLES_CONFIG.skillMinGapRatio;
  const marginX = bounds.width * cfg.safeMargin;
  const headerInsetWorld = computeHeaderInsetWorld(
    headerHeightPx,
    viewportHeightPx,
    bounds.height
  );
  const headerSafetyWorld =
    viewportHeightPx > 0 ? (1 / viewportHeightPx) * bounds.height : 0;
  const marginBottom = bounds.height * cfg.bottomCaptionZone;
  const safeMaxY = bounds.height * 0.5 - headerInsetWorld - headerSafetyWorld;
  const safeMinY = -bounds.height * 0.5 + marginBottom;
  const safe: StackSafeRect = {
    minX: -bounds.width * 0.5 + marginX,
    maxX: bounds.width * 0.5 - marginX,
    minY: safeMinY,
    maxY: Math.max(safeMinY + 0.1, safeMaxY),
    width: Math.max(0.1, bounds.width - marginX * 2),
    height: Math.max(0.1, safeMaxY - safeMinY),
  };

  const isMobile = aspect < cfg.mobileAspectThreshold;
  const cols = isMobile ? cfg.mobileCols : cfg.desktopCols;
  const rows = isMobile ? cfg.mobileRows : cfg.desktopRows;
  const baseCoreSize = bounds.height * (isMobile ? cfg.mobileCoreSize : cfg.desktopCoreSize);
  const baseSecondarySize =
    bounds.height * (isMobile ? cfg.mobileSecondarySize : cfg.desktopSecondarySize);
  const labelAllowance = bounds.height * cfg.labelGapRatio;
  const ordered = orderSkillsForGrid(skills);
  const rand = createSeededRandom(seed ^ hashString(getSkillListSignature(ordered)));
  const jitters = ordered.map(() => ({ x: rand() * 2 - 1, y: rand() * 2 - 1 }));

  let scaleFactor = 1;
  let finalNodes: MutableNode[] = [];

  for (let attempt = 0; attempt < cfg.shrinkAttempts; attempt += 1) {
    const coreSize = baseCoreSize * scaleFactor;
    const secondarySize = baseSecondarySize * scaleFactor;
    const { slots, cellW, cellH } = buildStaggeredSlots(
      ordered.length,
      cols,
      rows,
      safe,
      coreSize * 0.5,
      labelAllowance
    );

    finalNodes = ordered.map((skill, idx) => {
      const slot = slots[idx] ?? { x: 0, y: 0 };
      const j = jitters[idx] ?? { x: 0, y: 0 };
      const size = skill.tier === 'core' ? coreSize : secondarySize;
      const node: MutableNode = {
        skill,
        x: slot.x + j.x * cellW * PARTICLES_CONFIG.layoutJitter,
        y: slot.y + j.y * cellH * PARTICLES_CONFIG.layoutJitter,
        size,
        radius: size * 0.5,
      };
      clampToSafe(node, safe, labelAllowance);
      return node;
    });

    if (relaxGapOnly(finalNodes, safe, gapRatio, labelAllowance, rand)) break;
    if (scaleFactor <= cfg.minScaleFactor) break;
    scaleFactor = Math.max(cfg.minScaleFactor, scaleFactor * cfg.shrinkStep);
  }

  return {
    safeRect: safe,
    minGapRatio: gapRatio,
    headerInsetWorld,
    nodes: finalNodes.map((n) => ({
      skill: n.skill,
      x: n.x,
      y: n.y,
      size: n.size,
      radius: n.radius,
      nx: (n.x + bounds.width * 0.5) / bounds.width,
      ny: (bounds.height * 0.5 - n.y) / bounds.height,
      labelNy: (bounds.height * 0.5 - (n.y - n.radius)) / bounds.height,
    })),
  };
}
