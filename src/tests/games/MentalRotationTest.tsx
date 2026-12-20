import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import {
  generateMentalRotationTrial,
  type MentalRotationTrial,
  type PolyominoCell,
} from '../../core/generators';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const DURATION_SEC = 45;

function PolyominoSvg({
  cells,
  rotationDeg,
  mirrored,
  accent,
}: {
  cells: PolyominoCell[];
  rotationDeg: number;
  mirrored: boolean;
  accent: string;
}) {
  const maxX = Math.max(...cells.map((c) => c.x));
  const maxY = Math.max(...cells.map((c) => c.y));
  const cellSize = 22;
  const w = (maxX + 1) * cellSize;
  const h = (maxY + 1) * cellSize;
  const offsetX = 70 - w / 2;
  const offsetY = 70 - h / 2;

  return (
    <svg viewBox="0 0 140 140" className="w-32 h-32 sm:w-40 sm:h-40">
      <g
        transform={`translate(70 70) rotate(${rotationDeg}) scale(${mirrored ? -1 : 1}, 1) translate(-70 -70)`}
      >
        {cells.map((c, i) => (
          <rect
            key={i}
            x={offsetX + c.x * cellSize + 1.5}
            y={offsetY + c.y * cellSize + 1.5}
            width={cellSize - 3}
            height={cellSize - 3}
            rx={4}
            fill={i === 0 ? '#22D3EE' : accent}
            stroke="#07090E"
            strokeWidth={1.5}
          />
        ))}
      </g>
    </svg>
  );
}

export default function MentalRotationTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [trial, setTrial] = useState<MentalRotationTrial>(() => generateMentalRotationTrial());
  const [timeLeft, setTimeLeft] = useState(DURATION_SEC);
  const [score, setScore] = useState(0);
  const [shake, setShake] = useState(false);

  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    const startMs = performance.now();
    const tick = window.setInterval(() => {
      const rem = Math.max(0, DURATION_SEC - (performance.now() - startMs) / 1000);
      setTimeLeft(Math.ceil(rem));
      if (rem <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        window.clearInterval(tick);
        const total = hitsRef.current + missesRef.current;
        const accuracy = Math.round((hitsRef.current / Math.max(1, total)) * 100);
        const net = Math.max(0, hitsRef.current - missesRef.current);
        onComplete({
          rawValue: net,
          secondaryMetrics: [
            { labelKey: 'hits', value: String(hitsRef.current) },
            { labelKey: 'accuracy', value: `${accuracy}%` },
          ],
        });
      }
    }, 100);
    return () => {
      finishedRef.current = true;
      window.clearInterval(tick);
    };
  }, [onComplete]);

  useEffect(() => {
    onLiveStat?.(dict.arena.timeLeft, `${timeLeft}s · ${score} pts`);
  }, [dict.arena.timeLeft, onLiveStat, score, timeLeft]);

  const answer = useCallback(
    (userSaysSame: boolean) => {
      if (finishedRef.current) return;
      const isCorrect = userSaysSame === !trial.isMirrored;
      if (isCorrect) {
        hitsRef.current += 1;
        setScore(Math.max(0, hitsRef.current - missesRef.current));
        sensory.hit(hitsRef.current);
      } else {
        missesRef.current += 1;
        setScore(Math.max(0, hitsRef.current - missesRef.current));
        sensory.error();
        setShake(true);
        window.setTimeout(() => setShake(false), 180);
      }
      setTrial(generateMentalRotationTrial());
    },
    [trial.isMirrored],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        answer(true);
      } else if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        answer(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answer]);

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-6 sm:p-8 select-none">
      <div className="text-xs font-mono text-[#94A3B8] tabular-nums">
        {dict.arena.score}: {score}
      </div>

      <div
        className={`my-auto flex items-center justify-center gap-4 sm:gap-10 ${shake ? 'animate-nb-shake' : ''}`}
      >
        <div className="p-3 sm:p-5 rounded-2xl bg-[#111622] border border-[#1E293B]">
          <PolyominoSvg
            cells={trial.baseCells}
            rotationDeg={trial.baseRotationDeg}
            mirrored={false}
            accent="#06B6D4"
          />
        </div>
        <div className="p-3 sm:p-5 rounded-2xl bg-[#111622] border border-[#1E293B]">
          <PolyominoSvg
            cells={trial.baseCells}
            rotationDeg={trial.compareRotationDeg}
            mirrored={trial.isMirrored}
            accent="#06B6D4"
          />
        </div>
      </div>

      <div className="w-full max-w-md grid grid-cols-2 gap-3">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            answer(true);
          }}
          className="min-h-[54px] px-3 rounded-xl bg-[#06B6D4] hover:bg-[#22D3EE] text-[#07090E] font-semibold text-sm sm:text-base active:scale-[0.98] transition-transform"
        >
          {dict.gameplay.sameRotated}
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            answer(false);
          }}
          className="min-h-[54px] px-3 rounded-xl bg-[#171E2E] hover:bg-[#1E293B] border border-[#334155] text-[#F1F5F9] font-semibold text-sm sm:text-base active:scale-[0.98] transition-transform"
        >
          {dict.gameplay.mirroredDifferent}
        </button>
      </div>
    </div>
  );
}
