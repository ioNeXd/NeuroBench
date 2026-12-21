import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

function getGridConfig(level: number): { size: number; targets: number } {
  if (level <= 2) return { size: 3, targets: 2 + level };
  if (level <= 5) return { size: 4, targets: 3 + level };
  if (level <= 9) return { size: 5, targets: 4 + level };
  return { size: 6, targets: Math.min(20, 4 + level) };
}

function pickCells(total: number, count: number): Set<number> {
  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return new Set(indices.slice(0, count));
}

export default function VisualMemoryTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [phase, setPhase] = useState<'show' | 'input' | 'transition'>('show');
  const [targets, setTargets] = useState<Set<number>>(() => pickCells(9, 3));
  const [found, setFound] = useState<Set<number>>(new Set());
  const [wrong, setWrong] = useState<Set<number>>(new Set());
  const mistakesRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const { size, targets: targetCount } = getGridConfig(level);

  const startLevel = useCallback((nextLevel: number) => {
    if (finishedRef.current) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const cfg = getGridConfig(nextLevel);
    setLevel(nextLevel);
    setTargets(pickCells(cfg.size * cfg.size, cfg.targets));
    setFound(new Set());
    setWrong(new Set());
    setPhase('show');
    timerRef.current = window.setTimeout(() => {
      if (!finishedRef.current) setPhase('input');
    }, Math.min(1800, 950 + nextLevel * 80));
  }, []);

  useEffect(() => {
    startLevel(1);
    return () => {
      finishedRef.current = true;
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [startLevel]);

  useEffect(() => {
    onLiveStat?.(dict.arena.level, `${level} · ${dict.arena.lives} ${lives}`);
  }, [dict.arena.level, dict.arena.lives, level, lives, onLiveStat]);

  const handleTile = (idx: number) => {
    if (finishedRef.current || phase !== 'input' || found.has(idx) || wrong.has(idx)) return;

    if (targets.has(idx)) {
      const nextFound = new Set(found);
      nextFound.add(idx);
      setFound(nextFound);
      sensory.hit(nextFound.size);

      if (nextFound.size === targetCount) {
        setPhase('transition');
        sensory.levelUp();
        const nextLevel = level + 1;
        timerRef.current = window.setTimeout(() => startLevel(nextLevel), 480);
      }
    } else {
      const nextWrong = new Set(wrong);
      nextWrong.add(idx);
      setWrong(nextWrong);
      mistakesRef.current += 1;
      sensory.error();

      if (nextWrong.size >= 3) {
        setPhase('transition');
        const nextLives = lives - 1;
        setLives(nextLives);
        if (nextLives <= 0) {
          finishedRef.current = true;
          onComplete({
            rawValue: level,
            secondaryMetrics: [
              { labelKey: 'highestLevel', value: String(level) },
              { labelKey: 'mistakes', value: String(mistakesRef.current) },
            ],
          });
        } else {
          timerRef.current = window.setTimeout(() => startLevel(level), 650);
        }
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-5 gap-5 select-none">
      <div className="text-sm font-medium text-[var(--text-secondary)]">
        {phase === 'show' ? dict.gameplay.memorizePattern : dict.gameplay.reproducePattern}
      </div>

      <div
        className="grid gap-2 w-full max-w-[360px] aspect-square"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: size * size }, (_, idx) => {
          const isLit = phase === 'show' && targets.has(idx);
          const isFound = found.has(idx);
          const isWrong = wrong.has(idx);

          return (
            <button
              key={idx}
              type="button"
              disabled={phase !== 'input'}
              onPointerDown={(e) => {
                e.preventDefault();
                handleTile(idx);
              }}
              aria-label={`Tile ${idx + 1}`}
              className={`rounded-xl border transition-all duration-150 ${
                isLit || isFound
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-hover)] scale-[0.98]'
                  : isWrong
                    ? 'bg-[#F43F5E]/35 border-[var(--state-error)] animate-nb-shake'
                    : 'bg-[var(--surface-1)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
