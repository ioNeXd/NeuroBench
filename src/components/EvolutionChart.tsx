import { memo, useState } from 'react';
import type { TimelinePoint } from '../core/types';

interface EvolutionChartProps {
  points: TimelinePoint[];
  emptyMessage: string;
  height?: number;
}

export const EvolutionChart = memo(function EvolutionChart({
  points,
  emptyMessage,
  height = 200,
}: EvolutionChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const activePoints = points.filter((p) => p.average !== null);

  if (activePoints.length === 0) {
    return (
      <div
        role="status"
        className="w-full flex items-center justify-center border border-dashed border-[var(--border-subtle)] rounded-lg text-sm text-[var(--text-muted)] px-4 text-center"
        style={{ height }}
      >
        {emptyMessage}
      </div>
    );
  }

  const width = 520;
  const padX = 34;
  const padTop = 20;
  const padBottom = 30;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padX + plotW / 2
        : padX + (idx / (points.length - 1)) * plotW;
    const y =
      p.average !== null
        ? padTop + plotH - (Math.max(0, Math.min(100, p.average)) / 100) * plotH
        : null;
    return { ...p, x, y, idx };
  });

  const validCoords = coords.filter((c): c is typeof c & { y: number } => c.y !== null);
  const isSinglePoint = validCoords.length === 1;
  const pathD =
    validCoords.length > 1
      ? validCoords
          .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
          .join(' ')
      : '';

  const areaD =
    validCoords.length > 1
      ? `${pathD} L ${validCoords[validCoords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${validCoords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const activeTooltip =
    hoveredIdx !== null
      ? coords[hoveredIdx]
      : isSinglePoint
        ? validCoords[0]
        : null;

  const ariaSummary = activePoints.map((p) => `${p.label}: ${p.average}`).join(', ');

  return (
    <div className="w-full relative" style={{ minHeight: height }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={`Evolution curve (${ariaSummary})`}
      >
        <defs>
          <linearGradient id="nb-evo-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Minimal Tufte horizontal reference gridlines */}
        {[0, 25, 50, 75, 100].map((v) => {
          const y = padTop + plotH - (v / 100) * plotH;
          return (
            <g key={v}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke={v === 0 ? 'var(--border-strong)' : 'var(--border-subtle)'}
                strokeWidth={v === 0 ? 1.1 : 0.9}
                strokeDasharray={v === 50 ? '3 3' : undefined}
              />
              {v > 0 && (
                <text
                  x={padX - 7}
                  y={y + 3}
                  textAnchor="end"
                  fill="var(--text-muted)"
                  className="text-[9px] font-mono tabular-nums"
                >
                  {v}
                </text>
              )}
            </g>
          );
        })}

        {/* Interactive Hairline Crosshair Probe */}
        {activeTooltip && activeTooltip.y !== null && (
          <g>
            <line
              x1={padX}
              y1={activeTooltip.y}
              x2={width - padX}
              y2={activeTooltip.y}
              stroke="var(--accent-primary)"
              strokeOpacity="0.3"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <line
              x1={activeTooltip.x}
              y1={padTop}
              x2={activeTooltip.x}
              y2={padTop + plotH}
              stroke="var(--accent-primary)"
              strokeOpacity="0.38"
              strokeWidth={1}
              strokeDasharray="2 3"
            />
          </g>
        )}

        {areaD && <path d={areaD} fill="url(#nb-evo-fill)" />}
        {pathD && (
          <path
            d={pathD}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* X labels + interactive points */}
        {coords.map((c) => {
          const isHovered = hoveredIdx === c.idx;
          return (
            <g key={c.key}>
              <text
                x={c.x}
                y={height - 8}
                textAnchor="middle"
                fill={isHovered ? 'var(--text-primary)' : 'var(--text-secondary)'}
                className="text-[10px] font-mono"
              >
                {c.label}
              </text>
              {c.y !== null && (
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${c.label}: ${c.average} (${c.count})`}
                  onFocus={() => setHoveredIdx(c.idx)}
                  onBlur={() => setHoveredIdx(null)}
                  onPointerEnter={() => setHoveredIdx(c.idx)}
                  onPointerLeave={() => setHoveredIdx(null)}
                  onClick={() => setHoveredIdx(isHovered ? null : c.idx)}
                  className="cursor-pointer outline-none"
                >
                  <circle cx={c.x} cy={c.y} r={14} fill="transparent" />
                  {(isSinglePoint || isHovered) && (
                    <circle cx={c.x} cy={c.y} r={9} fill="var(--accent-soft)" />
                  )}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isHovered || isSinglePoint ? 5 : 3.5}
                    fill="var(--bg-canvas)"
                    stroke="var(--accent-hover)"
                    strokeWidth={2}
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* Compact Monospace Coordinate HUD */}
        {activeTooltip && activeTooltip.y !== null && (
          <g
            transform={`translate(${Math.min(width - 102, Math.max(12, activeTooltip.x - 46))}, ${Math.max(4, activeTooltip.y - 38)})`}
          >
            <rect
              width={94}
              height={26}
              rx={5}
              fill="var(--surface-1)"
              stroke="var(--accent-primary)"
              strokeOpacity="0.7"
              strokeWidth={1}
            />
            <text
              x={47}
              y={17}
              textAnchor="middle"
              fill="var(--text-primary)"
              className="text-[11px] font-mono font-semibold tabular-nums"
            >
              {activeTooltip.average} · n={activeTooltip.count}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
});
