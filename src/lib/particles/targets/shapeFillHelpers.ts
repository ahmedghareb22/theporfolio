import { isInsideRoundedRect } from './shapeHelpers';

/** Stratified jittered grid fill inside a rounded rectangle to avoid clumping. */
export function jitteredFill(
  count: number,
  cx: number,
  cy: number,
  width: number,
  height: number,
  radius: number,
  rand: () => number,
  emit: (x: number, y: number) => void
): void {
  if (count <= 0) return;
  const aspect = width / Math.max(1e-4, height);
  const oversample = 1.18;
  const rows = Math.max(1, Math.ceil(Math.sqrt((count * oversample) / aspect)));
  const cols = Math.max(1, Math.ceil(rows * aspect));
  const cellW = width / cols;
  const cellH = height / rows;
  const hw = width * 0.5;
  const hh = height * 0.5;

  const xs: number[] = [];
  const ys: number[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const px = cx - hw + (col + 0.15 + rand() * 0.7) * cellW;
      const py = cy - hh + (row + 0.15 + rand() * 0.7) * cellH;
      if (isInsideRoundedRect(px, py, cx, cy, hw, hh, radius)) {
        xs.push(px);
        ys.push(py);
      }
    }
  }

  for (let i = xs.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tx = xs[i] ?? 0;
    const ty = ys[i] ?? 0;
    xs[i] = xs[j] ?? 0;
    ys[i] = ys[j] ?? 0;
    xs[j] = tx;
    ys[j] = ty;
  }

  const available = xs.length;
  for (let i = 0; i < count; i += 1) {
    if (available > 0) {
      const idx = i % available;
      emit(xs[idx] ?? cx, ys[idx] ?? cy);
    } else {
      emit(cx, cy);
    }
  }
}

export function circleOutline(
  count: number,
  cx: number,
  cy: number,
  radius: number,
  rings: number,
  ringOffset: number,
  rand: () => number,
  emit: (x: number, y: number) => void
): void {
  if (count <= 0 || rings <= 0) return;
  const basePerRing = Math.floor(count / rings);
  const remainder = count - basePerRing * rings;
  for (let ring = 0; ring < rings; ring += 1) {
    const ringCount = basePerRing + (ring < remainder ? 1 : 0);
    const r = Math.max(0.001, radius - ring * ringOffset);
    for (let i = 0; i < ringCount; i += 1) {
      const angle = ((i + rand() * 0.25) / Math.max(1, ringCount)) * Math.PI * 2;
      emit(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
    }
  }
}

export function sampleLineSegment(
  count: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  rand: () => number,
  emit: (x: number, y: number, z: number) => void
): void {
  if (count <= 0) return;
  for (let i = 0; i < count; i += 1) {
    const t = (i + rand() * 0.45) / Math.max(1, count);
    emit(ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t);
  }
}

export function sampleDisc(
  count: number,
  cx: number,
  cy: number,
  radius: number,
  rand: () => number,
  emit: (x: number, y: number) => void
): void {
  for (let i = 0; i < count; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * radius;
    emit(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist);
  }
}
