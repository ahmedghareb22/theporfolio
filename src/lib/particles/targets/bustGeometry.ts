/**
 * Pure procedural 3D surface evaluators for a clean, stylized developer bust:
 * smooth sculpted head, over-ear studio headphones, slim rectangular glasses,
 * tapered neck, and structured hoodie/jacket shoulders with collar seams.
 * All coordinates are normalized around height ~= 0.78 before viewport scaling.
 */

export interface SurfacePoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  /** Feature points (glasses, headphone rims, collar seams) skip heavy rejection. */
  isFeature?: boolean;
}

const HEAD_CENTER_Y = 0.175;
const HEAD_RX = 0.132;
const HEAD_RY = 0.172;
const HEAD_RZ = 0.148;
const BUST_BOTTOM_Y = -0.34;

function normalizeNormal(nx: number, ny: number, nz: number): [number, number, number] {
  const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
  if (len < 1e-6) return [0, 0, 1];
  return [nx / len, ny / len, nz / len];
}

function gaussian(value: number, sigma: number): number {
  const ratio = value / sigma;
  return Math.exp(-ratio * ratio * 0.5);
}

/** Smooth, clean sculptural head without uncanny facial recesses. */
export function sampleDevHead(u: number, v: number): SurfacePoint {
  const theta = u * Math.PI * 2;
  const phi = Math.acos(1 - 2 * v);
  const sinPhi = Math.sin(phi);
  const dirX = sinPhi * Math.sin(theta);
  const dirY = Math.cos(phi);
  const dirZ = sinPhi * Math.cos(theta);

  let x = dirX * HEAD_RX;
  const y = dirY * HEAD_RY;
  let z = dirZ * HEAD_RZ;

  // Clean tapered jawline & subtle chin contour
  if (dirY < 0.08) {
    const jawT = Math.min(1, (0.08 - dirY) / 1.08);
    const widthScale = 1 - jawT * 0.27 * Math.pow(jawT, 0.75);
    x *= widthScale;
    if (dirZ > 0) {
      z += gaussian(dirY + 0.72, 0.28) * gaussian(dirX, 0.38) * 0.014;
    }
  }

  // Slight back-of-head volume for balanced 3/4 silhouette
  if (dirZ < 0 && dirY > -0.2) {
    z -= gaussian(dirY - 0.3, 0.55) * 0.016;
  }

  const [nx, ny, nz] = normalizeNormal(dirX / HEAD_RX, dirY / HEAD_RY, dirZ / HEAD_RZ);
  return { x, y: y + HEAD_CENTER_Y, z, nx, ny, nz };
}

/** Over-ear studio headphones: padded arched headband, sleek oval ear cups, yokes. */
export function sampleHeadphones(pick: number, u: number, v: number): SurfacePoint {
  // 0..0.38: arched headband across crown
  if (pick < 0.38) {
    const arcMax = (98 * Math.PI) / 180;
    const angle = (u * 2 - 1) * arcMax;
    const spineX = Math.sin(angle) * 0.156;
    const spineY = HEAD_CENTER_Y + Math.cos(angle) * 0.194;
    const spineZ = -0.006;

    const tubeAngle = v * Math.PI * 2;
    const radR = 0.0125 + (1 - Math.abs(Math.sin(angle))) * 0.004;
    const radZ = 0.024;
    const nx = Math.sin(angle) * Math.cos(tubeAngle);
    const ny = Math.cos(angle) * Math.cos(tubeAngle);
    const nz = Math.sin(tubeAngle);

    return {
      x: spineX + nx * radR,
      y: spineY + ny * radR,
      z: spineZ + nz * radZ,
      nx,
      ny,
      nz,
      isFeature: true,
    };
  }

  // 0.38..0.46: sleek connector yokes joining headband to ear cup tops
  const side = u < 0.5 ? -1 : 1;
  const localU = u < 0.5 ? u * 2 : (u - 0.5) * 2;
  if (pick < 0.46) {
    const y = 0.22 + v * 0.068;
    const t = localU * Math.PI * 2;
    const x = side * 0.156 + Math.cos(t) * 0.007;
    const z = -0.006 + Math.sin(t) * 0.011;
    return { x, y, z, nx: side, ny: 0, nz: Math.sin(t), isFeature: true };
  }

  // 0.46..1.0: left & right studio oval ear cups (outer rim ring + domed cap)
  const cupCenterX = side * 0.148;
  const cupCenterY = 0.166;
  const cupCenterZ = -0.006;
  const cupRy = 0.068;
  const cupRz = 0.056;
  const theta = localU * Math.PI * 2;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  // Crisp outer rim ring & padded inner seam
  if (v < 0.48) {
    const ringT = v / 0.48;
    const dx = side * (0.004 + ringT * 0.036);
    const bulge = 1 + Math.sin(ringT * Math.PI) * 0.07;
    return {
      x: cupCenterX + dx,
      y: cupCenterY + cosT * cupRy * bulge,
      z: cupCenterZ + sinT * cupRz * bulge,
      nx: side * 0.25,
      ny: cosT,
      nz: sinT,
      isFeature: true,
    };
  }

  // Slightly domed sleek outer faceplate
  const radial = Math.sqrt((v - 0.48) / 0.52);
  const capOffset = side * (0.04 + (1 - radial * radial) * 0.012);
  return {
    x: cupCenterX + capOffset,
    y: cupCenterY + cosT * cupRy * radial,
    z: cupCenterZ + sinT * cupRz * radial,
    nx: side,
    ny: cosT * 0.25,
    nz: sinT * 0.25,
    isFeature: true,
  };
}

function sampleRoundedRectPerimeter(t: number, hw: number, hh: number, r: number): [number, number] {
  const angle = t * Math.PI * 2;
  const cx = Math.cos(angle);
  const sy = Math.sin(angle);
  // Superellipse approximates sleek modern rounded-rectangular glasses frames cleanly
  const sx = Math.sign(cx) * Math.pow(Math.abs(cx), 0.52);
  const cy = Math.sign(sy) * Math.pow(Math.abs(sy), 0.52);
  return [sx * (hw - r * 0.1), cy * (hh - r * 0.1)];
}

/** Minimalist sleek rectangular glasses frames wrapping cleanly across the face. */
export function sampleGlasses(pick: number, u: number, v: number): SurfacePoint {
  const eyeY = 0.188;
  const hw = 0.04;
  const hh = 0.026;
  const frameOffsetX = 0.052;
  const tube = 0.0038;
  const tv = v * Math.PI * 2;

  // 0..0.72: left & right rounded-rectangle rims
  if (pick < 0.72) {
    const side = pick < 0.36 ? -1 : 1;
    const [lx, ly] = sampleRoundedRectPerimeter(u, hw, hh, 0.009);
    const x = side * frameOffsetX + lx;
    const y = eyeY + ly + Math.sin(tv) * tube;
    // Curve gently around head surface so rims sit flush on the face
    const zCurve = Math.sqrt(Math.max(0.01, HEAD_RZ * HEAD_RZ * (1 - (x / 0.18) ** 2)));
    const z = zCurve + 0.018 + Math.cos(tv) * tube;
    return { x, y, z, nx: 0, ny: Math.sin(tv) * 0.2, nz: 1, isFeature: true };
  }

  // 0.72..0.80: nose bridge bar
  if (pick < 0.8) {
    const x = (u * 2 - 1) * 0.013;
    const archY = eyeY + 0.006 + (1 - (x / 0.013) ** 2) * 0.004;
    const z = HEAD_RZ + 0.014 + Math.cos(tv) * tube;
    return { x, y: archY + Math.sin(tv) * tube, z, nx: 0, ny: 0.2, nz: 1, isFeature: true };
  }

  // 0.80..1.0: slim temple arms extending back toward headphones
  const side = pick < 0.9 ? -1 : 1;
  const z = 0.118 * (1 - u) + 0.008;
  const x = side * (0.092 + u * 0.044);
  const y = eyeY + 0.005 - u * 0.008 + Math.sin(tv) * (tube * 0.8);
  return { x, y, z, nx: side, ny: 0, nz: 0.2, isFeature: true };
}

/** Tapered neck joining head and collar. */
export function sampleDevNeck(u: number, v: number): SurfacePoint {
  const theta = u * Math.PI * 2;
  const y = -0.072 + v * 0.115;
  const flare = Math.pow(1 - v, 2) * 0.016;
  const rx = 0.062 + (1 - v) * 0.012 + flare;
  const rz = 0.058 + (1 - v) * 0.01 + flare * 0.7;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const [nx, ny, nz] = normalizeNormal(sinT, -0.1, cosT);
  return { x: sinT * rx, y, z: cosT * rz - 0.01, nx, ny, nz };
}

/** Clean raised crewneck/hoodie collar ring + subtle front seams + bottom cut rim. */
export function sampleCollar(pick: number, u: number, v: number): SurfacePoint {
  // 0..0.52: raised crewneck/hoodie collar ring
  if (pick < 0.52) {
    const theta = u * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const tube = v * Math.PI * 2;
    const rx = 0.098 + Math.cos(tube) * 0.012;
    const rz = 0.09 + Math.cos(tube) * 0.012;
    const dip = cosT > 0 ? cosT * 0.024 : 0;
    return {
      x: sinT * rx,
      y: -0.068 - dip + Math.sin(tube) * 0.014,
      z: cosT * rz - 0.008,
      nx: sinT,
      ny: 0.35,
      nz: cosT,
      isFeature: true,
    };
  }

  // 0.52..0.74: crisp minimal front jacket/hoodie V-line seam
  if (pick < 0.74) {
    const side = pick < 0.63 ? -1 : 1;
    const y = -0.092 - u * 0.246;
    const x = side * (0.044 + (1 - u) * 0.018 + (v - 0.5) * 0.004);
    const z = 0.118 + (1 - u) * 0.01 - (x / 0.38) ** 2 * 0.08;
    return { x, y, z, nx: side * 0.2, ny: 0, nz: 1, isFeature: true };
  }

  // 0.74..1.0: crisp flat bottom chest cut rim
  const theta = u * Math.PI * 2;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  return {
    x: sinT * 0.352,
    y: BUST_BOTTOM_Y,
    z: cosT * 0.148 - 0.01,
    nx: sinT,
    ny: -0.2,
    nz: cosT,
    isFeature: true,
  };
}

/** Smooth structured shoulders/chest dome cut cleanly across the mid-chest. */
export function sampleDevShoulders(u: number, v: number): SurfacePoint {
  const theta = u * Math.PI * 2;
  const phi = Math.acos(Math.max(0.06, 1 - v * 0.94));
  const sinPhi = Math.sin(phi);
  const dirX = sinPhi * Math.sin(theta);
  const dirY = Math.cos(phi);
  const dirZ = sinPhi * Math.cos(theta);

  const rx = 0.355;
  const ry = 0.24;
  const rz = 0.15;
  const x = dirX * rx;
  let y = -0.31 + dirY * ry;
  const z = dirZ * rz - 0.01;

  y += gaussian(dirX, 0.3) * Math.max(0, dirY) * 0.055;
  if (y < BUST_BOTTOM_Y) y = BUST_BOTTOM_Y;

  const [nx, ny, nz] = normalizeNormal(dirX / rx, dirY / ry, dirZ / rz);
  return { x, y, z, nx, ny, nz };
}
