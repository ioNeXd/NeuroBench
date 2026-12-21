import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

interface ChimpCell {
  index: number;
  num: number;
}

function createBoard(count: number, gridCols: number, gridRows: number): Map<number, number> {
  const total = gridCols * gridRows;
  const slots = Array.from({ length: total }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  const map = new Map<number, number>();
  for (let n = 1; n <= count; n++) {
    map.set(slots[n - 1], n);
  }
  return map;
}

export default function ChimpTest({ deviceProfile, onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const cols = deviceProfile === 'mobile' ? 5 : 6;
  const rows = deviceProfile === 'mobile' ? 6 : 5;
  const [count, setCount] = useState(4);
  const [lives, setLives] = useState(3);
  const [board, setBoard] = useState<Map<number, number>>(() => createBoard(4, cols, rows));
  const [nextNum, setNextNum] = useState(1);
  const [masked, setMasked] = useState(false);
  const finishedRef = useRef(false);

  const resetRound = useCallback(
    (nextCount: number) => {
      setBoard(createBoard(nextCount, cols, rows));
      setNextNum(1);
      setMasked(false);
    },
    [cols, rows],
  );

  useEffect(() => {
    onLiveStat?.(dict.units.numbers, `${count} · ${dict.arena.lives} ${lives}`);
  }, [count, dict.arena.lives, dict.units.numbers, lives, onLiveStat]);

  const handleCell = (cell: ChimpCell) => {
    if (finishedRef.current || cell.num < nextNum) return;

    if (cell.num === nextNum) {
      sensory.hit(cell.num);
      if (cell.num === 1) {
        setMasked(true);
      }

      if (cell.num === count) {
        sensory.levelUp();
        const nextCount = Math.min(cols * rows - 2, count + 1);
        setCount(nextCount);
        resetRound(nextCount);
      } else {
        setNextNum(cell.num + 1);
      }
    } else {
      sensory.error();
      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) {
        finishedRef.current = true;
        const highestPassed = count > 4 ? count - 1 : 0;
        onComplete({
          rawValue: highestPassed,
          secondaryMetrics: [
            { labelKey: 'highestLevel', value: `${highestPassed} ${dict.units.numbers}` },
          ],
        });
      } else {
        resetRound(count);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 gap-4 select-none">
      <div className="text-xs sm:text-sm text-[var(--text-secondary)]">{dict.gameplay.tapInOrder}</div>

      <div
        className="grid gap-2 w-full max-w-[460px]"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: cols * rows }, (_, idx) => {
          const num = board.get(idx);
          if (num === undefined || num < nextNum) {
            return <div key={idx} className="aspect-square" />;
          }
          return (
            <button
              key={`${count}-${idx}`}
              type="button"
              aria-label={masked ? 'Hidden tile' : `Tile ${num}`}
              onPointerDown={(e) => {
                e.preventDefault();
                handleCell({ index: idx, num });
              }}
              className={`aspect-square rounded-xl border font-mono text-xl sm:text-2xl font-bold tabular-nums transition-all duration-100 active:scale-95 ${
                masked
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-hover)] text-transparent'
                  : 'bg-[var(--surface-1)] border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}
