import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import {
  generateRavenMatrixPuzzle,
  type MatrixCellSpec,
  type RavenMatrixPuzzle,
} from '../../core/generators';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const TOTAL_PUZZLES = 10;

function MatrixCellSvg({ spec, patternId }: { spec: MatrixCellSpec; patternId: string }) {
  const positions =
    spec.count === 1
      ? [{ x: 50, y: 50, scale: 1 }]
      : spec.count === 2
        ? [
            { x: 32, y: 50, scale: 0.72 },
            { x: 68, y: 50, scale: 0.72 },
          ]
        : [
            { x: 50, y: 28, scale: 0.62 },
            { x: 30, y: 68, scale: 0.62 },
            { x: 70, y: 68, scale: 0.62 },
          ];

  const fillVal =
    spec.fill === 'solid'
      ? 'var(--accent-primary)'
      : spec.fill === 'striped'
        ? `url(#${patternId})`
        : 'transparent';

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <pattern
          id={patternId}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="var(--accent-primary)"
            strokeWidth="4"
          />
        </pattern>
      </defs>
      {positions.map((pos, idx) => (
        <g
          key={idx}
          transform={`translate(${pos.x}, ${pos.y}) rotate(${spec.rotationDeg}) scale(${pos.scale})`}
        >
          {spec.shape === 'circle' && (
            <circle
              cx="0"
              cy="0"
              r="22"
              fill={fillVal}
              stroke="var(--accent-primary)"
              strokeWidth="4"
            />
          )}
          {spec.shape === 'square' && (
            <rect
              x="-20"
              y="-20"
              width="40"
              height="40"
              rx="4"
              fill={fillVal}
              stroke="var(--accent-primary)"
              strokeWidth="4"
            />
          )}
          {spec.shape === 'triangle' && (
            <polygon
              points="0,-24 23,19 -23,19"
              fill={fillVal}
              stroke="var(--accent-primary)"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          )}
          {spec.shape === 'diamond' && (
            <polygon
              points="0,-25 22,0 0,25 -22,0"
              fill={fillVal}
              stroke="var(--accent-primary)"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          )}
        </g>
      ))}
    </svg>
  );
}

export default function MatrixReasoningTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const baseUid = useId().replace(/:/g, '');
  const [step, setStep] = useState(1);
  const [puzzle, setPuzzle] = useState<RavenMatrixPuzzle>(() => generateRavenMatrixPuzzle(1));
  const [selected, setSelected] = useState<{ idx: number; ok: boolean } | null>(null);

  const stepRef = useRef(1);
  const puzzleRef = useRef(puzzle);
  const solvedRef = useRef(0);
  const missesRef = useRef(0);
  const streakRef = useRef(0);
  const maxStreakRef = useRef(0);
  const decisionTimesRef = useRef<number[]>([]);
  const puzzleStartRef = useRef(performance.now());
  const lockedRef = useRef(false);
  const finishedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    onLiveStat?.(dict.arena.round, `1/${TOTAL_PUZZLES}`);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [dict.arena.round, onLiveStat]);

  const handleChoose = useCallback(
    (optIdx: number) => {
      if (finishedRef.current || lockedRef.current) return;
      lockedRef.current = true;

      const rt = Math.round(performance.now() - puzzleStartRef.current);
      decisionTimesRef.current.push(rt);

      const ok = optIdx === puzzleRef.current.correctOptionIndex;
      setSelected({ idx: optIdx, ok });

      if (ok) {
        solvedRef.current += 1;
        streakRef.current += 1;
        if (streakRef.current > maxStreakRef.current) {
          maxStreakRef.current = streakRef.current;
        }
        sensory.success();
      } else {
        missesRef.current += 1;
        streakRef.current = 0;
        sensory.error();
      }

      timerRef.current = window.setTimeout(() => {
        if (stepRef.current >= TOTAL_PUZZLES) {
          if (finishedRef.current) return;
          finishedRef.current = true;
          const accuracy = Math.round((solvedRef.current / TOTAL_PUZZLES) * 100);
          const avgDecision =
            decisionTimesRef.current.length > 0
              ? (
                  decisionTimesRef.current.reduce((s, v) => s + v, 0) /
                  decisionTimesRef.current.length /
                  1000
                ).toFixed(1)
              : '0.0';
          onComplete({
            rawValue: solvedRef.current,
            secondaryMetrics: [
              { labelKey: 'accuracy', value: `${accuracy}%` },
              { labelKey: 'avgDecision', value: `${avgDecision} s` },
              { labelKey: 'streak', value: String(maxStreakRef.current) },
              { labelKey: 'misses', value: String(missesRef.current) },
            ],
          });
          return;
        }

        const nextStep = stepRef.current + 1;
        const nextPuzzle = generateRavenMatrixPuzzle(nextStep);
        stepRef.current = nextStep;
        puzzleRef.current = nextPuzzle;
        puzzleStartRef.current = performance.now();
        lockedRef.current = false;
        setStep(nextStep);
        setPuzzle(nextPuzzle);
        setSelected(null);
        onLiveStat?.(dict.arena.round, `${nextStep}/${TOTAL_PUZZLES}`);
      }, 380);
    },
    [dict.arena.round, onComplete, onLiveStat],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1) {
        e.preventDefault();
        handleChoose(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleChoose]);

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-5 select-none py-1">
      <div className="flex items-center justify-between w-full text-xs text-[var(--text-secondary)]">
        <span className="font-mono tabular-nums">
          {dict.arena.round} {step}/{TOTAL_PUZZLES}
        </span>
        <span className="font-medium text-[var(--text-primary)]">
          {dict.gameplay.matrixPrompt}
        </span>
      </div>

      {/* 3x3 Raven Progressive Matrix */}
      <div className="w-full max-w-[290px] sm:max-w-[310px] aspect-square grid grid-cols-3 gap-2.5 p-3 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
        {puzzle.grid.map((cell, idx) => (
          <div
            key={idx}
            className={`rounded-xl border flex items-center justify-center p-1.5 ${
              cell === null
                ? 'border-dashed border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-2)]'
            }`}
          >
            {cell ? (
              <MatrixCellSvg spec={cell} patternId={`${baseUid}-g-${step}-${idx}`} />
            ) : (
              <span className="text-2xl font-mono font-bold text-[var(--accent-primary)]">?</span>
            )}
          </div>
        ))}
      </div>

      {/* 4 Option Tiles */}
      <div className="w-full max-w-md grid grid-cols-4 gap-2.5">
        {puzzle.options.map((opt, idx) => {
          const isPicked = selected?.idx === idx;
          const borderClass = isPicked
            ? selected.ok
              ? 'border-emerald-500 bg-emerald-500/15'
              : 'border-rose-500 bg-rose-500/15'
            : 'border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--accent-primary)]';

          return (
            <button
              key={idx}
              type="button"
              aria-label={`Option ${idx + 1}`}
              onPointerDown={(e) => {
                e.preventDefault();
                handleChoose(idx);
              }}
              className={`relative aspect-square rounded-xl border-2 p-2 transition-all active:scale-95 cursor-pointer ${borderClass}`}
            >
              <MatrixCellSvg spec={opt} patternId={`${baseUid}-o-${step}-${idx}`} />
              <span className="absolute top-1 left-1.5 text-[10px] font-mono text-[var(--text-muted)]">
                {idx + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
