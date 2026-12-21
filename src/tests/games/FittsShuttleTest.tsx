import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

interface ShuttleBlock {
  distanceRatio: number; // fraction of stage width between centers (0.48..0.82)
  widthPx: number;
}

const BLOCKS: ShuttleBlock[] = [
  { distanceRatio: 0.52, widthPx: 72 },
  { distanceRatio: 0.68, widthPx: 54 },
  { distanceRatio: 0.76, widthPx: 44 },
  { distanceRatio: 0.82, widthPx: 36 },
];

const REPS_PER_BLOCK = 4; // 16 measured movements total
const TOTAL_MOVEMENTS = BLOCKS.length * REPS_PER_BLOCK;

export default function FittsShuttleTest({ deviceProfile, onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  const [step, setStep] = useState(0); // 0 = initial anchor tap, 1..16 = timed reciprocal movements
  const [missFlash, setMissFlash] = useState(false);

  const blockIndex = Math.min(BLOCKS.length - 1, Math.floor(Math.max(0, step - 1) / REPS_PER_BLOCK));
  const block = BLOCKS[blockIndex];
  const activeSide: 'left' | 'right' = step % 2 === 0 ? 'left' : 'right';

  const metricsRef = useRef({
    lastHitAt: 0,
    idValues: [] as number[],
    mtSeconds: [] as number[],
    misses: 0,
    finished: false,
  });

  useEffect(() => {
    return () => {
      metricsRef.current.finished = true;
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  useEffect(() => {
    onLiveStat?.(dict.arena.round, `${Math.min(step, TOTAL_MOVEMENTS)} / ${TOTAL_MOVEMENTS}`);
  }, [dict.arena.round, onLiveStat, step]);

  const triggerMissFlash = useCallback(() => {
    setMissFlash(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setMissFlash(false), 160);
  }, []);

  const handleTargetHit = useCallback(
    (side: 'left' | 'right') => {
      const m = metricsRef.current;
      if (m.finished) return;

      if (side !== activeSide) {
        if (step > 0) m.misses += 1;
        sensory.error();
        triggerMissFlash();
        return;
      }

      const now = performance.now();
      const stageWidth = stageRef.current?.clientWidth ?? 640;
      const effectiveWidth = deviceProfile === 'mobile' ? Math.max(44, block.widthPx) : block.widthPx;
      const distancePx = Math.max(120, stageWidth * block.distanceRatio);

      if (step > 0 && m.lastHitAt > 0) {
        const mtSec = Math.max(0.08, (now - m.lastHitAt) / 1000);
        // Shannon formulation of Fitts's Law Index of Difficulty: ID = log2(D / W + 1)
        const idBits = Math.log2(distancePx / effectiveWidth + 1);
        m.idValues.push(idBits);
        m.mtSeconds.push(mtSec);
      }

      m.lastHitAt = now;
      sensory.hit(step);

      if (step >= TOTAL_MOVEMENTS) {
        m.finished = true;
        const avgId = m.idValues.reduce((a, b) => a + b, 0) / Math.max(1, m.idValues.length);
        const avgMt = m.mtSeconds.reduce((a, b) => a + b, 0) / Math.max(1, m.mtSeconds.length);
        const accuracyRatio = TOTAL_MOVEMENTS / (TOTAL_MOVEMENTS + m.misses);
        const rawThroughput = (avgId / Math.max(0.05, avgMt)) * accuracyRatio;
        const throughput = Math.round(rawThroughput * 100) / 100;

        sensory.levelUp();
        onComplete({
          rawValue: throughput,
          secondaryMetrics: [
            { labelKey: 'avgDecision', value: `${Math.round(avgMt * 1000)} ms` },
            { labelKey: 'accuracy', value: `${Math.round(accuracyRatio * 100)}%` },
            { labelKey: 'misses', value: String(m.misses) },
          ],
        });
      } else {
        setStep((prev) => prev + 1);
      }
    },
    [activeSide, block.distanceRatio, block.widthPx, deviceProfile, onComplete, step, triggerMissFlash],
  );

  const handleStageMiss = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (metricsRef.current.finished || step === 0) return;
    metricsRef.current.misses += 1;
    sensory.error();
    triggerMissFlash();
  };

  const widthPx = deviceProfile === 'mobile' ? Math.max(44, block.widthPx) : block.widthPx;
  const insetPct = ((1 - block.distanceRatio) / 2) * 100;

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 select-none">
      <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)] mb-3">
        <span>{step === 0 ? dict.gameplay.fittsStartHint : dict.gameplay.fittsAlternateHint}</span>
        <span className="tabular-nums">
          W={widthPx}px · {Math.min(step, TOTAL_MOVEMENTS)}/{TOTAL_MOVEMENTS}
        </span>
      </div>

      {/* Reciprocal Fitts Arena */}
      <div
        ref={stageRef}
        onPointerDown={handleStageMiss}
        className={`flex-1 min-h-[340px] relative rounded-xl bg-[var(--surface-1)] border overflow-hidden nb-hairline-grid cursor-crosshair transition-colors ${
          missFlash ? 'border-[var(--state-error)]' : 'border-[var(--border-subtle)]'
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute top-6 bottom-6 left-1/2 -translate-x-1/2 w-px bg-[var(--border-subtle)]"
        />

        <button
          type="button"
          aria-label="Left target"
          onPointerDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
            handleTargetHit('left');
          }}
          style={{
            left: `${insetPct}%`,
            width: `${widthPx}px`,
            transform: 'translateX(-50%)',
          }}
          className={`absolute top-8 bottom-8 rounded-lg border transition-colors flex flex-col items-center justify-center ${
            activeSide === 'left'
              ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
              : 'bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-muted)]'
          }`}
        >
          <span className="w-1.5 h-10 rounded-full bg-current opacity-85" />
        </button>

        <button
          type="button"
          aria-label="Right target"
          onPointerDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
            handleTargetHit('right');
          }}
          style={{
            left: `${100 - insetPct}%`,
            width: `${widthPx}px`,
            transform: 'translateX(-50%)',
          }}
          className={`absolute top-8 bottom-8 rounded-lg border transition-colors flex flex-col items-center justify-center ${
            activeSide === 'right'
              ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
              : 'bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-muted)]'
          }`}
        >
          <span className="w-1.5 h-10 rounded-full bg-current opacity-85" />
        </button>
      </div>
    </div>
  );
}
