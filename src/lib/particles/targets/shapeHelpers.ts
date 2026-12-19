/**
 * Core deterministic rounded-rectangle sampling and point-budget helpers
 * for procedural particle shapes.
 */

export interface PointWriter {
  write: (x: number, y: number, z: number) => void;
  getCursor: () => number;
}

export function createPointWriter(
  output: Float32Array,
  capacity: number,
  rand: () => number,
  jitter: number
): PointWriter {
  let cursor = 0;
  return {
    write(x: number, y: number, z: number): void {
      if (cursor >= capacity) return;
      const i = cursor * 3;
      output[i] = x + (rand() * 2 - 1) * jitter;
      output[i + 1] = y + (rand() * 2 - 1) * jitter;
      output[i + 2] = z + (rand() * 2 - 1) * jitter;
      cursor += 1;
    },
    getCursor(): number {
      return cursor;
    },
  };
}

/** Partitions `total` into integer counts matching `weights`, summing exactly to `total`. */
export function allocateCounts<K extends string>(
  total: number,
  weights: Record<K, number>
): Record<K, number> {
  const keys = Object.keys(weights) as K[];
  const counts = {} as Record<K, number>;
  let sum = 0;
  let largestKey = keys[0];
  let largestWeight = -1;

  for (const key of keys) {
    const w = weights[key];
    const c = Math.max(0, Math.floor(total * w));
    counts[key] = c;
    sum += c;
    if (w > largestWeight) {
      largestWeight = w;
      largestKey = key;
    }
  }

  if (largestKey !== undefined && sum < total) {
    counts[largestKey] += total - sum;
  }
  return counts;
}

/** Samples one point uniformly by arc length along a rounded rectangle perimeter. */
export function sampleRoundedRectPoint(
  t: number,
  cx: number,
  cy: number,
  width: number,
  height: number,
  radius: number
): [number, number] {
  const r = Math.min(radius, width * 0.49, height * 0.49);
  const sw = Math.max(0, width - r * 2);
  const sh = Math.max(0, height - r * 2);
  const arc = Math.PI * 0.5 * r;
  const perimeter = sw * 2 + sh * 2 + arc * 4;
  let d = (((t % 1) + 1) % 1) * perimeter;

  if (d < sw) return [cx - sw * 0.5 + d, cy + height * 0.5];
  d -= sw;
  if (d < arc) {
    const a = Math.PI * 0.5 - d / Math.max(1e-5, r);
    return [cx + sw * 0.5 + Math.cos(a) * r, cy + sh * 0.5 + Math.sin(a) * r];
  }
  d -= arc;
  if (d < sh) return [cx + width * 0.5, cy + sh * 0.5 - d];
  d -= sh;
  if (d < arc) {
    const a = -d / Math.max(1e-5, r);
    return [cx + sw * 0.5 + Math.cos(a) * r, cy - sh * 0.5 + Math.sin(a) * r];
  }
  d -= arc;
  if (d < sw) return [cx + sw * 0.5 - d, cy - height * 0.5];
  d -= sw;
  if (d < arc) {
    const a = -Math.PI * 0.5 - d / Math.max(1e-5, r);
    return [cx - sw * 0.5 + Math.cos(a) * r, cy - sh * 0.5 + Math.sin(a) * r];
  }
  d -= arc;
  if (d < sh) return [cx - width * 0.5, cy - sh * 0.5 + d];
  d -= sh;
  const a = Math.PI - d / Math.max(1e-5, r);
  return [cx - sw * 0.5 + Math.cos(a) * r, cy + sh * 0.5 + Math.sin(a) * r];
}

export interface RoundedRectOutlineOptions {
  count: number;
  cx: number;
  cy: number;
  width: number;
  height: number;
  radius: number;
  rings: number;
  ringOffset: number;
  rand: () => number;
  emit: (x: number, y: number, ringIndex: number) => void;
}

/** Distributes points proportionally to arc length across concentric inward rings. */
export function roundedRectOutline(opts: RoundedRectOutlineOptions): void {
  const { count, cx, cy, width, height, radius, rings, ringOffset, rand, emit } = opts;
  if (count <= 0 || rings <= 0) return;

  const basePerRing = Math.floor(count / rings);
  const remainder = count - basePerRing * rings;

  for (let ring = 0; ring < rings; ring += 1) {
    const ringCount = basePerRing + (ring < remainder ? 1 : 0);
    const shrink = ring * ringOffset;
    const rw = Math.max(0.002, width - shrink * 2);
    const rh = Math.max(0.002, height - shrink * 2);
    const rr = Math.max(0.001, radius - shrink);

    for (let i = 0; i < ringCount; i += 1) {
      const t = (i + rand() * 0.35) / Math.max(1, ringCount);
      const [px, py] = sampleRoundedRectPoint(t, cx, cy, rw, rh, rr);
      emit(px, py, ring);
    }
  }
}

/** Returns the 4 corner arc midpoint coordinates of a rounded rectangle. */
export function roundedRectCorners(
  cx: number,
  cy: number,
  width: number,
  height: number,
  radius: number
): [number, number][] {
  const r = Math.min(radius, width * 0.49, height * 0.49);
  const hx = width * 0.5 - r;
  const hy = height * 0.5 - r;
  const diag = r * Math.SQRT1_2;
  return [
    [cx + hx + diag, cy + hy + diag],
    [cx + hx + diag, cy - hy - diag],
    [cx - hx - diag, cy - hy - diag],
    [cx - hx - diag, cy + hy + diag],
  ];
}

export function isInsideRoundedRect(
  px: number,
  py: number,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  radius: number
): boolean {
  const r = Math.min(radius, halfW, halfH);
  const dx = Math.max(0, Math.abs(px - cx) - (halfW - r));
  const dy = Math.max(0, Math.abs(py - cy) - (halfH - r));
  return dx * dx + dy * dy <= r * r;
}
