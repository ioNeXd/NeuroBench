import { useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import { generateSchulteGrid } from '../../core/generators';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

export default function SchulteTableTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [grid] = useState<number[]>(() => generateSchulteGrid(5));
  const [nextNum, setNextNum] = useState(1);
  const [wrongCell, setWrongCell] = useState<number | null>(null);

  const startRef = useRef<number>(performance.now());
  const mistakesRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (finishedRef.current) return;
      const sec = ((performance.now() - startRef.current) / 1000).toFixed(1);
      onLiveStat?.(dict.gameplay.findNextNumber, `#${nextNum} · ${sec}s`);
    }, 100);
    return () => window.clearInterval(interval);
  }, [dict.gameplay.findNextNumber, nextNum, onLiveStat]);

  const handleCell = (val: number) => {
    if (finishedRef.current) return;
    if (val === nextNum) {
      sensory.hit(val);
      if (val === 25) {
        finishedRef.current = true;
        const elapsedSec = Math.round(((performance.now() - startRef.current) / 1000) * 10) / 10;
        const accuracy = Math.round((25 / (25 + mistakesRef.current)) * 100);
        onComplete({
          rawValue: elapsedSec,
          secondaryMetrics: [
            { labelKey: 'accuracy', value: `${accuracy}%` },
            { labelKey: 'mistakes', value: String(mistakesRef.current) },
          ],
        });
      } else {
        setNextNum(val + 1);
      }
    } else {
      mistakesRef.current += 1;
      sensory.error();
      setWrongCell(val);
      window.setTimeout(() => setWrongCell((cur) => (cur === val ? null : cur)), 200);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 gap-4 select-none">
      <div className="text-sm text-[#94A3B8]">
        {dict.gameplay.findNextNumber}:{' '}
        <span className="font-mono font-bold text-lg text-[#22D3EE] tabular-nums ml-1">
          {nextNum}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 w-full max-w-[390px] aspect-square">
        {grid.map((val) => {
          const isDone = val < nextNum;
          const isWrong = wrongCell === val;
          return (
            <button
              key={val}
              type="button"
              disabled={isDone}
              onPointerDown={(e) => {
                e.preventDefault();
                handleCell(val);
              }}
              className={`rounded-xl border font-mono text-lg sm:text-xl font-bold tabular-nums transition-all duration-100 ${
                isDone
                  ? 'bg-[#06B6D4]/12 border-[#06B6D4]/30 text-[#06B6D4]/45'
                  : isWrong
                    ? 'bg-[#F43F5E]/30 border-[#F43F5E] text-[#F1F5F9] animate-nb-shake'
                    : 'bg-[#111622] border-[#1E293B] text-[#F1F5F9] hover:border-[#334155] active:scale-95'
              }`}
            >
              {val}
            </button>
          );
        })}
      </div>
    </div>
  );
}
