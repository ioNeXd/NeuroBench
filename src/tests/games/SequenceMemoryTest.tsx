import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

export default function SequenceMemoryTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [sequence, setSequence] = useState<number[]>(() => [Math.floor(Math.random() * 9)]);
  const [phase, setPhase] = useState<'watch' | 'input'>('watch');
  const [activeTile, setActiveTile] = useState<number | null>(null);
  const [wrongTile, setWrongTile] = useState<number | null>(null);
  const inputIdxRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const playSequence = useCallback((seq: number[]) => {
    clearTimers();
    setPhase('watch');
    setActiveTile(null);
    inputIdxRef.current = 0;

    seq.forEach((tile, idx) => {
      const onTimer = window.setTimeout(() => {
        if (finishedRef.current) return;
        setActiveTile(tile);
        sensory.sequenceNote(tile);
      }, 450 + idx * 540);
      const offTimer = window.setTimeout(() => {
        if (finishedRef.current) return;
        setActiveTile(null);
      }, 450 + idx * 540 + 340);
      timersRef.current.push(onTimer, offTimer);
    });

    const doneTimer = window.setTimeout(() => {
      if (!finishedRef.current) setPhase('input');
    }, 450 + seq.length * 540 + 80);
    timersRef.current.push(doneTimer);
  }, []);

  useEffect(() => {
    playSequence(sequence);
    return clearTimers;
  }, [playSequence, sequence]);

  useEffect(() => {
    return () => {
      finishedRef.current = true;
      clearTimers();
    };
  }, []);

  useEffect(() => {
    onLiveStat?.(dict.arena.level, `${sequence.length}`);
  }, [dict.arena.level, onLiveStat, sequence.length]);

  const handleTile = (idx: number) => {
    if (phase !== 'input' || finishedRef.current) return;
    const expected = sequence[inputIdxRef.current];

    if (idx === expected) {
      sensory.sequenceNote(idx);
      setActiveTile(idx);
      const offTimer = window.setTimeout(
        () => setActiveTile((cur) => (cur === idx ? null : cur)),
        170,
      );
      timersRef.current.push(offTimer);
      inputIdxRef.current += 1;

      if (inputIdxRef.current === sequence.length) {
        const nextTile = Math.floor(Math.random() * 9);
        const nextSeq = [...sequence, nextTile];
        setPhase('watch');
        const nextTimer = window.setTimeout(() => {
          if (!finishedRef.current) setSequence(nextSeq);
        }, 480);
        timersRef.current.push(nextTimer);
      }
    } else {
      finishedRef.current = true;
      setPhase('watch');
      sensory.error();
      setWrongTile(idx);
      const completed = Math.max(0, sequence.length - 1);
      const endTimer = window.setTimeout(() => {
        onComplete({
          rawValue: completed,
          secondaryMetrics: [
            { labelKey: 'highestLevel', value: String(completed) },
          ],
        });
      }, 420);
      timersRef.current.push(endTimer);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-5 gap-5 select-none">
      <div className="text-sm font-medium text-[var(--text-secondary)]">
        {phase === 'watch' ? dict.gameplay.watchSequence : dict.gameplay.yourTurn}
      </div>

      <div className="grid grid-cols-3 gap-3 w-full max-w-[330px] aspect-square">
        {Array.from({ length: 9 }, (_, idx) => {
          const isActive = activeTile === idx;
          const isWrong = wrongTile === idx;
          return (
            <button
              key={idx}
              type="button"
              disabled={phase !== 'input'}
              onPointerDown={(e) => {
                e.preventDefault();
                handleTile(idx);
              }}
              aria-label={`Pad ${idx + 1}`}
              className={`rounded-xl border transition-all duration-100 ${
                isActive
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-hover)] scale-[0.96]'
                  : isWrong
                    ? 'bg-[#F43F5E]/40 border-[var(--state-error)] animate-nb-shake'
                    : 'bg-[var(--surface-1)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
