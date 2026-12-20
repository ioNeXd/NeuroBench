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
    onLiveStat?.(dict.arena.round, `${Math.min(step, TOTAL_MOVEMENTS)} / ${TOTAL_MOVEMENTS}`);
  }, [dict.arena.round, onLiveStat, step]);

  const handleTargetHit = useCallback(
    (side: 'left' | 'right') => {
      const m = metricsRef.current;
      if (m.finished) return;

      if (side !== activeSide) {
        m.misses += 1;
        sensory.error();
        setMissFlash(true);
        window.setTimeout(() => setMissFlash(false), 160);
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
        // Penalize misses gently via effective throughput adjustment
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
    [activeSide, block.distanceRatio, block.widthPx, deviceProfile, onComplete, step],
  );

  const handleStageMiss = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    metricsRef.current.misses += 1;
    sensory.error();
    setMissFlash(true);
    window.setTimeout(() => setMissFlash(false), 160);
  };

  const widthPx = deviceProfile === 'mobile' ? Math.max(44, block.widthPx) : block.widthPx;
  const insetPct = ((1 - block.distanceRatio) / 2) * 100;

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 select-none">
      <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] mb-3">
        <span>{step === 0 ? dict.gameplay.fittsStartHint : dict.gameplay.fittsAlternateHint}</span>
        <span className="tabular-nums">
          W={widthPx}px · {Math.min(step, TOTAL_MOVEMENTS)}/{TOTAL_MOVEMENTS}
        </span>
      </div>

      {/* Reciprocal Fitts Arena */}
      <div
        ref={stageRef}
        onPointerDown={handleStageMiss}
        className={`flex-1 min-h-[340px] relative rounded-xl bg-[#0C101A] border overflow-hidden nb-hairline-grid cursor-crosshair transition-colors ${
          missFlash ? 'border-[#F43F5E]/75' : 'border-[#1D273B]'
        }`}
      >
        {/* Center calibration axis line */}
        <div
          aria-hidden="true"
          className="absolute top-6 bottom-6 left-1/2 -translate-x-1/2 w-px bg-[#1D273B]"
        />

        {/* Left Target Bar */}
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
              ? 'bg-[#06B6D4]/22 border-[#22D3EE] text-[#E6EDF5]'
              : 'bg-[#0F141F]/70 border-[#1D273B] text-[#475569]'
          }`}
        >
          <span className="w-1.5 h-10 rounded-full bg-current opacity-80" />
        </button>

        {/* Right Target Bar */}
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
              ? 'bg-[#06B6D4]/22 border-[#22D3EE] text-[#E6EDF5]'
              : 'bg-[#0F141F]/70 border-[#1D273B] text-[#475569]'
          }`}
        >
          <span className="w-1.5 h-10 rounded-full bg-current opacity-80" />
        </button>
      </div>
    </div>
  );
}
