import { PARTICLES_CONFIG } from '../particles.config';
import { createSeededRandom, shufflePointTriplets } from '../seeded-random';
import { fitAndPositionComputer } from './computerFit';
import { CRT_MONITOR_GEOMETRY as G } from './computerGeometry';
import { buildComputerMesh } from './computerMesh';
import {
  circleOutline,
  jitteredFill,
  sampleDisc,
  sampleLineSegment,
} from './shapeFillHelpers';
import { allocateCounts, createPointWriter, roundedRectOutline } from './shapeHelpers';
import {
  createRotationTrig,
  faceViewDot,
  lerpQuad,
  rotateVec3,
  sampleFaceEdges,
  sampleFaceFill,
  type SolidFace,
  type Vec3,
} from './solidFaceHelpers';
import { textTarget } from './textTarget';
import type { TargetGenerationContext } from '../particles.types';

function distributeByWeight(
  total: number,
  items: readonly SolidFace[],
  weightFn: (face: SolidFace) => number
): number[] {
  const weights = items.map((f) => Math.max(0, weightFn(f)));
  const sum = weights.reduce((a, b) => a + b, 0);
  if (total <= 0 || sum <= 0) return items.map(() => 0);
  const counts = weights.map((w) => Math.floor((total * w) / sum));
  const assigned = counts.reduce((a, b) => a + b, 0);
  let largest = 0;
  for (let i = 1; i < weights.length; i += 1) {
    if ((weights[i] ?? 0) > (weights[largest] ?? 0)) largest = i;
  }
  if (assigned < total) {
    counts[largest] = (counts[largest] ?? 0) + (total - assigned);
  }
  return counts;
}

function emitKeyboardKeys(
  count: number,
  topFace: SolidFace,
  rand: () => number,
  writeLocal: (p: Vec3) => void
): void {
  const kb = G.keyboard;
  const cells: { u: number; v: number; span: number }[] = [];
  for (let r = 0; r < kb.rows; r += 1) {
    const v =
      1 -
      (kb.padZ / kb.depth +
        (r / Math.max(1, kb.rows - 1)) * (1 - (kb.padZ * 2) / kb.depth));
    for (let c = 0; c < kb.cols; c += 1) {
      if (r === kb.spaceRow && c >= kb.spaceStartCol && c <= kb.spaceEndCol) continue;
      const u =
        kb.padX / kb.width +
        (c / Math.max(1, kb.cols - 1)) * (1 - (kb.padX * 2) / kb.width);
      cells.push({ u, v, span: 1 });
    }
    if (r === kb.spaceRow) {
      const midCol = (kb.spaceStartCol + kb.spaceEndCol) * 0.5;
      const u =
        kb.padX / kb.width +
        (midCol / Math.max(1, kb.cols - 1)) * (1 - (kb.padX * 2) / kb.width);
      cells.push({
        u,
        v,
        span: (kb.spaceEndCol - kb.spaceStartCol + 1) * kb.spaceSamplesPerCol,
      });
    }
  }
  const totalWeight = cells.reduce((s, cell) => s + cell.span, 0);
  const perCell = cells.map((cell) => Math.floor((count * cell.span) / totalWeight));
  const used = perCell.reduce((a, b) => a + b, 0);
  if (used < count && cells.length > 0) {
    const lastIdx = cells.length - 1;
    perCell[lastIdx] = (perCell[lastIdx] ?? 0) + (count - used);
  }
  for (let ci = 0; ci < cells.length; ci += 1) {
    const cell = cells[ci];
    const cCount = perCell[ci] ?? 0;
    if (!cell) continue;
    for (let i = 0; i < cCount; i += 1) {
      const du = (rand() * 2 - 1) * (cell.span > 1 ? 0.14 : kb.keyJitterX);
      const dv = (rand() * 2 - 1) * kb.keyJitterZ;
      const p = lerpQuad(
        topFace.corners,
        Math.max(0.02, Math.min(0.98, cell.u + du)),
        Math.max(0.04, Math.min(0.96, cell.v + dv))
      );
      writeLocal([
        p[0] + topFace.normal[0] * kb.keyLift,
        p[1] + topFace.normal[1] * kb.keyLift,
        p[2] + topFace.normal[2] * kb.keyLift,
      ]);
    }
  }
}

/**
 * Generates a solid 3D early-2000s CRT monitor + swivel base + wedge keyboard
 * point cloud with base 3/4 view rotation, normal-based hidden-surface culling,
 * orientation-shaded densities, recessed glass, "</>" symbol, vents, and keys.
 */
export function computerTarget(ctx: TargetGenerationContext): Float32Array {
  const { count, seed, bounds, aspect } = ctx;
  const output = new Float32Array(count * 3);
  if (count <= 0) return output;

  const rand = createSeededRandom(seed ^ G.seeds.baseSalt);
  const writer = createPointWriter(output, count, rand, PARTICLES_CONFIG.computerJitter);
  const trig = createRotationTrig(PARTICLES_CONFIG.computerBaseYawDeg, PARTICLES_CONFIG.computerBasePitchDeg);
  const writeLocal = (p: Vec3) => {
    const r = rotateVec3(p, trig);
    writer.write(r[0], r[1], r[2]);
  };

  const mesh = buildComputerMesh();
  const visible = mesh.faces.filter((f) => faceViewDot(f, trig) > PARTICLES_CONFIG.computerVisibilityMargin);
  const budget = allocateCounts(count, PARTICLES_CONFIG.computerPartWeights);
  const density = PARTICLES_CONFIG.computerFaceDensity;

  // 1. Visible monitor face edges (2 rings) + bezel outlines
  const monitorFaces = visible.filter((f) => f.group === 'monitor');
  const outerBezelCount = Math.floor(budget.edges * G.sampling.bezelOuterShare);
  const screenRimCount = Math.floor(budget.edges * G.sampling.bezelScreenShare);
  const monitorEdgeBudget = Math.max(0, budget.edges - outerBezelCount - screenRimCount);
  const edgeAlloc = distributeByWeight(monitorEdgeBudget, monitorFaces, (f) => Math.sqrt(f.area) * density[f.kind]);
  for (let i = 0; i < monitorFaces.length; i += 1) {
    const face = monitorFaces[i];
    if (face) sampleFaceEdges(face, edgeAlloc[i] ?? 0, G.sampling.edgeRings, G.sampling.edgeRingOffset, G.sampling.edgeSubtleZLift, rand, writeLocal);
  }
  roundedRectOutline({ count: outerBezelCount, cx: 0, cy: 0, width: G.bezel.outerWidth, height: G.bezel.outerHeight, radius: G.bezel.outerRadius, rings: G.bezel.outerRings, ringOffset: G.bezel.outerRingOffset, rand, emit: (x, y) => writeLocal([x, y, G.bezel.detailZ]) });
  roundedRectOutline({ count: screenRimCount, cx: 0, cy: G.bezel.screenCenterY, width: G.bezel.screenWidth, height: G.bezel.screenHeight, radius: G.bezel.screenRadius, rings: G.bezel.screenRings, ringOffset: G.bezel.screenRingOffset, rand, emit: (x, y) => writeLocal([x, y, G.bezel.detailZ]) });

  // 2. Orientation-shaded surface fills + recessed screen glass fill
  const glassFillCount = Math.floor(budget.fills * 0.24);
  const surfaceFillBudget = Math.max(0, budget.fills - glassFillCount);
  const fillAlloc = distributeByWeight(surfaceFillBudget, monitorFaces, (f) => f.area * density[f.kind]);
  for (let i = 0; i < monitorFaces.length; i += 1) {
    const face = monitorFaces[i];
    if (face) sampleFaceFill(face, fillAlloc[i] ?? 0, rand, writeLocal);
  }
  jitteredFill(glassFillCount, 0, G.bezel.screenCenterY, G.bezel.screenWidth - G.bezel.glassInset * 2, G.bezel.screenHeight - G.bezel.glassInset * 2, Math.max(0.01, G.bezel.screenRadius - G.bezel.glassInset), rand, (x, y) => writeLocal([x, y, G.bezel.glassZ]));

  // 3. Monospace "</>" symbol on recessed glass
  if (budget.symbol > 0 && typeof document !== 'undefined') {
    const tCfg = PARTICLES_CONFIG.text;
    const screenAspect = G.bezel.screenWidth / G.bezel.screenHeight;
    const wFill = screenAspect < tCfg.wrapAspectThreshold ? tCfg.mobileWidthFill : tCfg.desktopWidthFill;
    const symBuf = textTarget({ count: budget.symbol, seed: seed ^ G.seeds.symbolSalt, bounds: { width: (G.bezel.screenWidth * G.bezel.symbolWidthRatio) / wFill, height: (G.bezel.screenHeight * G.bezel.symbolHeightRatio) / tCfg.maxHeightFill, depth: G.bezel.symbolDepthJitter }, locale: 'en', text: PARTICLES_CONFIG.computer.symbolText, fontFamily: PARTICLES_CONFIG.computer.symbolFont, aspect: screenAspect });
    const zScale = G.bezel.symbolDepthJitter / tCfg.depthJitter;
    for (let i = 0; i < budget.symbol; i += 1) {
      const idx = i * 3;
      writeLocal([symBuf[idx] ?? 0, (symBuf[idx + 1] ?? 0) + G.bezel.screenCenterY, (symBuf[idx + 2] ?? 0) * zScale + G.bezel.symbolZ]);
    }
  }

  // 4. Keyboard faces + top 5x14 key grid with space bar
  const kbFaces = visible.filter((f) => f.group === 'keyboard');
  const kbKeysCount = Math.floor(budget.keyboard * G.sampling.keyboardKeysShare);
  const kbEdgeCount = Math.floor((budget.keyboard - kbKeysCount) * 0.6);
  const kbFillCount = Math.max(0, budget.keyboard - kbKeysCount - kbEdgeCount);
  const kbEdgeAlloc = distributeByWeight(kbEdgeCount, kbFaces, (f) => Math.sqrt(f.area) * density[f.kind]);
  const kbFillAlloc = distributeByWeight(kbFillCount, kbFaces, (f) => f.area * density[f.kind]);
  for (let i = 0; i < kbFaces.length; i += 1) {
    const face = kbFaces[i];
    if (!face) continue;
    sampleFaceEdges(face, kbEdgeAlloc[i] ?? 0, G.sampling.edgeRings, G.sampling.edgeRingOffset, G.sampling.edgeSubtleZLift, rand, writeLocal);
    sampleFaceFill(face, kbFillAlloc[i] ?? 0, rand, writeLocal);
  }
  emitKeyboardKeys(kbKeysCount, mesh.keyboardTopFace, rand, writeLocal);

  // 5. Details: 7 top rear vents, bezel badge, power button, LED dot
  const ventCount = Math.floor(budget.details * G.sampling.detailsVentsShare);
  const badgeCount = Math.floor(budget.details * G.sampling.detailsBadgeShare);
  const powerCount = Math.floor(budget.details * G.sampling.detailsPowerShare);
  const ledCount = Math.max(0, budget.details - ventCount - badgeCount - powerCount);
  const perVent = Math.floor(ventCount / G.rear.ventCount);
  for (let v = 0; v < G.rear.ventCount; v += 1) {
    const t = G.rear.ventStartT + (G.rear.ventEndT - G.rear.ventStartT) * (v / Math.max(1, G.rear.ventCount - 1));
    const uMin = (1 - G.rear.ventWidthRatio) * 0.5;
    const a = lerpQuad(mesh.rearTopFace.corners, uMin, t);
    const b = lerpQuad(mesh.rearTopFace.corners, 1 - uMin, t);
    const lift = G.rear.ventLift;
    const n = mesh.rearTopFace.normal;
    sampleLineSegment(perVent, a[0] + n[0] * lift, a[1] + n[1] * lift, a[2] + n[2] * lift, b[0] + n[0] * lift, b[1] + n[1] * lift, b[2] + n[2] * lift, rand, (x, y, z) => writeLocal([x, y, z]));
  }
  const { badge, powerButton, led, detailZ } = G.bezel;
  roundedRectOutline({ count: badgeCount, cx: badge.cx, cy: badge.cy, width: badge.w, height: badge.h, radius: badge.r, rings: badge.rings, ringOffset: badge.offset, rand, emit: (x, y) => writeLocal([x, y, detailZ]) });
  circleOutline(powerCount, powerButton.cx, powerButton.cy, powerButton.r, powerButton.rings, powerButton.offset, rand, (x, y) => writeLocal([x, y, detailZ]));
  sampleDisc(ledCount, led.cx, led.cy, led.r, rand, (x, y) => writeLocal([x, y, detailZ]));

  // 6. Base and neck visible faces + swivel base rounded double outline
  const bnFaces = visible.filter((f) => f.group === 'baseAndNeck');
  const bnOutlineCount = Math.floor(budget.baseAndNeck * 0.35);
  const bnEdgeCount = Math.floor((budget.baseAndNeck - bnOutlineCount) * G.sampling.baseEdgeShare);
  const bnFillCount = Math.max(0, budget.baseAndNeck - bnOutlineCount - bnEdgeCount);
  const bnEdgeAlloc = distributeByWeight(bnEdgeCount, bnFaces, (f) => Math.sqrt(f.area) * density[f.kind]);
  const bnFillAlloc = distributeByWeight(bnFillCount, bnFaces, (f) => f.area * density[f.kind]);
  for (let i = 0; i < bnFaces.length; i += 1) {
    const face = bnFaces[i];
    if (!face) continue;
    sampleFaceEdges(face, bnEdgeAlloc[i] ?? 0, G.sampling.edgeRings, G.sampling.edgeRingOffset, G.sampling.edgeSubtleZLift, rand, writeLocal);
    sampleFaceFill(face, bnFillAlloc[i] ?? 0, rand, writeLocal);
  }
  const baseTopY = (mesh.baseTopFace.corners[0]?.[1] ?? 0) + G.base.topOutlineLift;
  roundedRectOutline({ count: bnOutlineCount, cx: 0, cy: G.base.centerZ, width: G.base.width, height: G.base.depth, radius: G.base.topCornerRadius, rings: G.base.topOutlineRings, ringOffset: G.base.topOutlineOffset, rand, emit: (x, z) => writeLocal([x, baseTopY, z]) });

  fitAndPositionComputer(
    output,
    count,
    bounds,
    aspect,
    ctx.headerHeightPx,
    ctx.viewportHeightPx
  );
  shufflePointTriplets(output, count, seed ^ 0x51a7f00d);
  return output;
}
