/**
 * Pure 3D solid-face math, hidden-surface visibility filtering,
 * 2-ring quad outline sampling, and stratified bilinear quad fill helpers.
 */

export type Vec3 = readonly [number, number, number];

export type FaceKind = 'front' | 'top' | 'side';

export type FaceGroup = 'monitor' | 'baseAndNeck' | 'keyboard';

export interface SolidFace {
  id: string;
  kind: FaceKind;
  group: FaceGroup;
  corners: readonly [Vec3, Vec3, Vec3, Vec3];
  normal: Vec3;
  area: number;
  /** Optional cutout check in local unrotated coordinates (used for front screen opening). */
  excludePoint?: (p: Vec3) => boolean;
}

export interface RotationTrig {
  cy: number;
  sy: number;
  cx: number;
  sx: number;
}

export function createRotationTrig(yawDeg: number, pitchDeg: number): RotationTrig {
  const rad = Math.PI / 180;
  const yaw = yawDeg * rad;
  const pitch = pitchDeg * rad;
  return {
    cy: Math.cos(yaw),
    sy: Math.sin(yaw),
    cx: Math.cos(pitch),
    sx: Math.sin(pitch),
  };
}

/** Rotates a point or normal by Y (yaw) then X (pitch) in right-handed space. */
export function rotateVec3(p: Vec3, trig: RotationTrig): Vec3 {
  const x1 = p[0] * trig.cy + p[2] * trig.sy;
  const z1 = -p[0] * trig.sy + p[2] * trig.cy;
  const y2 = p[1] * trig.cx - z1 * trig.sx;
  const z2 = p[1] * trig.sx + z1 * trig.cx;
  return [x1, y2, z2];
}

export function computeFaceNormal(corners: readonly [Vec3, Vec3, Vec3, Vec3]): Vec3 {
  const [p0, p1, , p3] = corners;
  const ux = p1[0] - p0[0];
  const uy = p1[1] - p0[1];
  const uz = p1[2] - p0[2];
  const vx = p3[0] - p0[0];
  const vy = p3[1] - p0[1];
  const vz = p3[2] - p0[2];
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
  if (len <= 1e-6) return [0, 0, 1];
  return [nx / len, ny / len, nz / len];
}

export function computeQuadArea(corners: readonly [Vec3, Vec3, Vec3, Vec3]): number {
  const [p0, p1, p2, p3] = corners;
  const triArea = (a: Vec3, b: Vec3, c: Vec3): number => {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    return 0.5 * Math.sqrt(cx * cx + cy * cy + cz * cz);
  };
  return triArea(p0, p1, p2) + triArea(p0, p2, p3);
}

/** Dot product against view vector (0, 0, +1) after applying base rotation. */
export function faceViewDot(face: SolidFace, trig: RotationTrig): number {
  return rotateVec3(face.normal, trig)[2];
}

export function lerpQuad(
  corners: readonly [Vec3, Vec3, Vec3, Vec3],
  u: number,
  v: number
): Vec3 {
  const [p0, p1, p2, p3] = corners;
  const bx = p0[0] + (p1[0] - p0[0]) * u;
  const by = p0[1] + (p1[1] - p0[1]) * u;
  const bz = p0[2] + (p1[2] - p0[2]) * u;
  const tx = p3[0] + (p2[0] - p3[0]) * u;
  const ty = p3[1] + (p2[1] - p3[1]) * u;
  const tz = p3[2] + (p2[2] - p3[2]) * u;
  return [bx + (tx - bx) * v, by + (ty - by) * v, bz + (tz - bz) * v];
}

/** Emits 2 slightly offset concentric rings along all 4 edges of a planar quad. */
export function sampleFaceEdges(
  face: SolidFace,
  count: number,
  rings: number,
  insetOffset: number,
  normalLift: number,
  rand: () => number,
  emit: (p: Vec3) => void
): void {
  if (count <= 0 || rings <= 0) return;
  const { corners, normal } = face;
  const basePerRing = Math.floor(count / rings);
  const rem = count - basePerRing * rings;

  for (let ring = 0; ring < rings; ring += 1) {
    const rCount = basePerRing + (ring < rem ? 1 : 0);
    const shrink = ring * insetOffset;
    const perEdge = Math.floor(rCount / 4);
    const edgeRem = rCount - perEdge * 4;
    const mid = lerpQuad(corners, 0.5, 0.5);

    for (let e = 0; e < 4; e += 1) {
      const a = corners[e];
      const b = corners[(e + 1) % 4];
      if (!a || !b) continue;
      const eCount = perEdge + (e < edgeRem ? 1 : 0);
      for (let i = 0; i < eCount; i += 1) {
        const t = (i + rand() * 0.45) / Math.max(1, eCount);
        const px = a[0] + (b[0] - a[0]) * t;
        const py = a[1] + (b[1] - a[1]) * t;
        const pz = a[2] + (b[2] - a[2]) * t;
        const dx = mid[0] - px;
        const dy = mid[1] - py;
        const dz = mid[2] - pz;
        const dLen = Math.max(1e-5, Math.sqrt(dx * dx + dy * dy + dz * dz));
        const shift = shrink / dLen;
        emit([
          px + dx * shift + normal[0] * normalLift,
          py + dy * shift + normal[1] * normalLift,
          pz + dz * shift + normal[2] * normalLift,
        ]);
      }
    }
  }
}

/** Emits a stratified jittered fill across a planar quad, honoring `excludePoint`. */
export function sampleFaceFill(
  face: SolidFace,
  count: number,
  rand: () => number,
  emit: (p: Vec3) => void
): void {
  if (count <= 0) return;
  const oversample = face.excludePoint ? 1.85 : 1.08;
  const rows = Math.max(1, Math.ceil(Math.sqrt(count * oversample)));
  const cols = rows;
  const pts: Vec3[] = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const u = (c + 0.14 + rand() * 0.72) / cols;
      const v = (r + 0.14 + rand() * 0.72) / rows;
      const p = lerpQuad(face.corners, u, v);
      if (face.excludePoint?.(p)) continue;
      pts.push(p);
    }
  }

  for (let i = pts.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = pts[i];
    const swap = pts[j];
    if (tmp && swap) {
      pts[i] = swap;
      pts[j] = tmp;
    }
  }

  const avail = pts.length;
  if (avail === 0) return;
  for (let i = 0; i < count; i += 1) {
    const p = pts[i % avail];
    if (p) emit(p);
  }
}
