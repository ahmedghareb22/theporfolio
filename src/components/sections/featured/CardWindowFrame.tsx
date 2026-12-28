import {
  CARD_FRAME_RATIOS,
  getChamferPolygon,
  type CardFrameStyle,
} from '@/lib/particles';

export interface CardWindowFrameProps {
  style: CardFrameStyle;
  aspect: number;
  isRtl: boolean;
}

/**
 * Always-visible crisp inline SVG card frame (1.5px non-scaling stroke using
 * `--text-muted`, giving >= 4.5:1 contrast in both light and dark themes).
 */
export function CardWindowFrame({ style, aspect, isRtl }: CardWindowFrameProps) {
  const safeAspect = Math.max(0.25, aspect);
  const vbW = safeAspect * 100;
  const vbH = 100;
  const strokeColor = 'var(--text-muted)';

  if (style === 'chamfer') {
    const poly = getChamferPolygon(safeAspect, 1, isRtl);
    const points = poly
      .map((p) => {
        const x = ((p.x + safeAspect * 0.5) / safeAspect) * vbW;
        const y = (0.5 - p.y) * vbH;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
    return (
      <svg
        aria-hidden="true"
        data-featured-card-frame=""
        viewBox={`0 0 ${vbW.toFixed(2)} ${vbH}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible p-[1px]"
      >
        <polygon
          points={points}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  const w = CARD_FRAME_RATIOS.window;
  const cornerR = w.cornerRadius * 100;
  const barY = w.barHeightRatio * 100;
  const barCy = barY * 0.5;
  const dotR = w.dotRadius * 100;
  const addrW = vbW * w.addressWidthRatio;
  const addrH = vbH * w.addressHeightRatio;
  const addrX = (vbW - addrW) * 0.5;
  const addrY = barCy - addrH * 0.5;
  const addrR = addrH * w.addressCornerRatio;

  const dotCenters = [0, 1, 2].map((i) => {
    const offset = vbW * (w.dotStartX + i * w.dotGapX);
    return isRtl ? vbW - offset : offset;
  });

  return (
    <svg
      aria-hidden="true"
      data-featured-card-frame=""
      viewBox={`0 0 ${vbW.toFixed(2)} ${vbH}`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible p-[1px]"
    >
      <rect
        x={0}
        y={0}
        width={vbW}
        height={vbH}
        rx={cornerR}
        ry={cornerR}
        fill="none"
        stroke={strokeColor}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1={0}
        y1={barY}
        x2={vbW}
        y2={barY}
        stroke={strokeColor}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
      {dotCenters.map((cx, i) => (
        <circle
          key={i}
          cx={cx}
          cy={barCy}
          r={dotR}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <rect
        x={addrX}
        y={addrY}
        width={addrW}
        height={addrH}
        rx={addrR}
        ry={addrR}
        fill="none"
        stroke={strokeColor}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
