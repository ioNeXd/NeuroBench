import { useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import { generateAnomalyLevel, type AnomalyLevel } from '../../core/generators';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const DURATION_SEC = 45;

export default function AnomalyDetectionTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [level, setLevel] = useState(1);
  const [puzzle, setPuzzle] = useState<AnomalyLevel>(() => generateAnomalyLevel(1));
  const [timeLeft, setTimeLeft] = useState(DURATION_SEC);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);

  const levelRef = useRef(1);
  const mistakesRef = useRef(0);
  const finishedRef = useRef(false);
  const wrongTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const startMs = performance.now();
    const tick = window.setInterval(() => {
      const rem = Math.max(0, DURATION_SEC - (performance.now() - startMs) / 1000);
      setTimeLeft(Math.ceil(rem));
      if (rem <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        window.clearInterval(tick);
        if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
        const solved = Math.max(0, levelRef.current - 1);
        const acc = Math.round((solved / Math.max(1, solved + mistakesRef.current)) * 100);
        onComplete({
          rawValue: solved,
          secondaryMetrics: [
            { labelKey: 'highestLevel', value: String(solved) },
            { labelKey: 'accuracy', value: `${acc}%` },
          ],
        });
      }
    }, 100);
    return () => {
      finishedRef.current = true;
      window.clearInterval(tick);
      if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
    };
  }, [onComplete]);

  useEffect(() => {
    onLiveStat?.(dict.arena.timeLeft, `${timeLeft}s · Lv ${level}`);
  }, [dict.arena.timeLeft, level, onLiveStat, timeLeft]);

  const handlePick = (idx: number) => {
    if (finishedRef.current) return;
    if (idx === puzzle.oddIndex) {
      sensory.hit(levelRef.current);
      const next = levelRef.current + 1;
      levelRef.current = next;
      setLevel(next);
      setPuzzle(generateAnomalyLevel(next));
      setWrongIdx(null);
    } else {
      mistakesRef.current += 1;
      sensory.error();
      setWrongIdx(idx);
      if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = window.setTimeout(
        () => setWrongIdx((cur) => (cur === idx ? null : cur)),
        200,
      );
    }
  };

  const total = puzzle.gridSize * puzzle.gridSize;
  const baseColor = `hsl(${puzzle.baseHue} 72% ${puzzle.baseLightness}%)`;
  const oddColor = `hsl(${puzzle.baseHue} 72% ${puzzle.oddLightness}%)`;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-5 gap-4 select-none">
      <div className="text-sm text-[var(--text-secondary)]">{dict.gameplay.findOddTile}</div>

      <div
        className="grid gap-2 w-full max-w-[370px] aspect-square"
        style={{ gridTemplateColumns: `repeat(${puzzle.gridSize}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: total }, (_, idx) => {
          const isOdd = idx === puzzle.oddIndex;
          const isWrong = wrongIdx === idx;
          const tileColor = puzzle.mode === 'shade' && isOdd ? oddColor : baseColor;
          const rotation = puzzle.mode === 'rotation' && isOdd ? puzzle.oddRotation : puzzle.baseRotation;

          return (
            <button
              key={`${level}-${idx}`}
              type="button"
              aria-label={`Cell ${idx + 1}`}
              onPointerDown={(e) => {
                e.preventDefault();
                handlePick(idx);
              }}
              className={`rounded-xl bg-[var(--surface-1)] border flex items-center justify-center active:scale-95 transition-transform ${
                isWrong ? 'border-[var(--state-error)] animate-nb-shake' : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
            >
              {puzzle.mode === 'shade' && (
                <span
                  className="w-[62%] h-[62%] rounded-lg block"
                  style={{ backgroundColor: tileColor }}
                />
              )}

              {puzzle.mode === 'rotation' && (
                <svg viewBox="0 0 40 40" className="w-[66%] h-[66%]" aria-hidden="true">
                  <g transform={`rotate(${rotation} 20 20)`}>
                    <path d="M12 8 H28 V14 H18 V32 H12 Z" fill={tileColor} />
                  </g>
                </svg>
              )}

              {puzzle.mode === 'shape' && (
                <svg viewBox="0 0 40 40" className="w-[66%] h-[66%]" aria-hidden="true">
                  {isOdd ? (
                    <polygon points="20,6 34,20 20,34 6,20" fill={tileColor} />
                  ) : (
                    <rect x="9" y="9" width="22" height="22" rx="4" fill={tileColor} />
                  )}
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
