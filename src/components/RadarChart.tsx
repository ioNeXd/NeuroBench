import { memo } from 'react';
import { PILLAR_ORDER, type PillarId } from '../core/types';

interface RadarChartProps {
  values: Record<PillarId, number | null>;
  previousValues?: Record<PillarId, number | null>;
  showComparison?: boolean;
  labels: Record<PillarId, string>;
  size?: number;
  title?: string;
}

function getPoint(cx: number, cy: number, radius: number, index: number, value: number): [number, number] {
  const angle = (Math.PI * 2 * index) / 6 - Math.PI / 2;
  const r = (radius * Math.max(6, Math.min(100, value))) / 100;
  return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
}

function polygonPoints(cx: number, cy: number, radius: number, values: number[]): string {
  return values
    .map((val, idx) => {
      const [x, y] = getPoint(cx, cy, radius, idx, val);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export const RadarChart = memo(function RadarChart({
  values,
  previousValues,
  showComparison = false,
  labels,
  size = 280,
  title = 'Cognitive Radar',
}: RadarChartProps) {
  const viewBoxSize = 324;
  const cx = viewBoxSize / 2;
  const cy = viewBoxSize / 2;
  const radius = 104;

  const currentArr = PILLAR_ORDER.map((p) => values[p] ?? 0);
  const hasAnyCurrent = PILLAR_ORDER.some((p) => values[p] !== null);
  const prevArr = previousValues ? PILLAR_ORDER.map((p) => previousValues[p] ?? 0) : null;
  const hasAnyPrev = previousValues ? PILLAR_ORDER.some((p) => previousValues[p] !== null) : false;

  const summaryAria = PILLAR_ORDER.map(
    (p) => `${labels[p]}: ${values[p] !== null ? Math.round(values[p] as number) : 'none'}`,
  ).join(', ');

  return (
    <div className="w-full flex items-center justify-center" style={{ minHeight: size }}>
      <svg
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        width={size}
        height={size}
        className="max-w-full h-auto overflow-visible"
        role="img"
        aria-label={`${title} (${summaryAria})`}
      >
        <title>{title}</title>

        {/* Concentric calibrated reference rings */}
        {[25, 50, 75, 100].map((level) => (
          <polygon
            key={level}
            points={polygonPoints(cx, cy, radius, [level, level, level, level, level, level])}
            fill="none"
            stroke={level === 100 ? 'var(--border-strong)' : 'var(--border-subtle)'}
            strokeWidth={level === 100 ? 1.2 : 0.9}
            strokeDasharray={level === 50 ? '2 3' : undefined}
          />
        ))}

        {/* Radial axis spokes */}
        {PILLAR_ORDER.map((pillar, idx) => {
          const [x, y] = getPoint(cx, cy, radius, idx, 100);
          return (
            <line
              key={pillar}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="var(--border-subtle)"
              strokeWidth={1}
            />
          );
        })}

        {/* Quiet radial scale ticks */}
        {[50, 100].map((tick) => {
          const [, ty] = getPoint(cx, cy, radius, 0, tick);
          return (
            <text
              key={tick}
              x={cx + 5}
              y={ty + 3}
              fill="var(--text-muted)"
              className="text-[8.5px] font-mono tabular-nums"
            >
              {tick}
            </text>
          );
        })}

        {/* Optional previous-period dashed comparison polygon */}
        {showComparison && prevArr && hasAnyPrev && (
          <polygon
            points={polygonPoints(cx, cy, radius, prevArr)}
            fill="var(--text-secondary)"
            fillOpacity="0.08"
            stroke="var(--text-secondary)"
            strokeWidth={1.35}
            strokeDasharray="4 4"
          />
        )}

        {/* Current period filled polygon */}
        {hasAnyCurrent && (
          <>
            <polygon
              points={polygonPoints(cx, cy, radius, currentArr)}
              fill="var(--accent-soft)"
              stroke="var(--accent-primary)"
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {PILLAR_ORDER.map((pillar, idx) => {
              const val = values[pillar];
              if (val === null) return null;
              const [x, y] = getPoint(cx, cy, radius, idx, val);
              return (
                <circle
                  key={pillar}
                  cx={x}
                  cy={y}
                  r={3.5}
                  fill="var(--bg-canvas)"
                  stroke="var(--accent-hover)"
                  strokeWidth={2}
                />
              );
            })}
          </>
        )}

        {/* Axis labels & tabular values */}
        {PILLAR_ORDER.map((pillar, idx) => {
          const [lx, ly] = getPoint(cx, cy, radius + 31, idx, 100);
          const val = values[pillar];
          const shortLabel = labels[pillar].split(' ')[0];
          return (
            <g key={`lbl-${pillar}`}>
              <text
                x={lx}
                y={ly - 2}
                textAnchor="middle"
                fill="var(--text-secondary)"
                className="text-[11px] font-medium"
              >
                {shortLabel}
              </text>
              <text
                x={lx}
                y={ly + 12}
                textAnchor="middle"
                fill={val !== null ? 'var(--accent-primary)' : 'var(--text-muted)'}
                className="text-[10.5px] font-mono font-semibold tabular-nums"
              >
                {val !== null ? `${Math.round(val)}` : '--'}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
