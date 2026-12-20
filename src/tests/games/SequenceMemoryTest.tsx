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
        setActiveTile(tile);
        sensory.sequenceNote(tile);
      }, 450 + idx * 540);
      const offTimer = window.setTimeout(() => {
        setActiveTile(null);
      }, 450 + idx * 540 + 340);
      timersRef.current.push(onTimer, offTimer);
    });

    const doneTimer = window.setTimeout(() => {
      setPhase('input');
    }, 450 + seq.length * 540 + 80);
    timersRef.current.push(doneTimer);
  }, []);

  useEffect(() => {
    playSequence(sequence);
    return clearTimers;
  }, [playSequence, sequence]);

  useEffect(() => {
    onLiveStat?.(dict.arena.level, `${sequence.length}`);
  }, [dict.arena.level, onLiveStat, sequence.length]);

  const handleTile = (idx: number) => {
    if (phase !== 'input') return;
    const expected = sequence[inputIdxRef.current];

    if (idx === expected) {
      sensory.sequenceNote(idx);
      setActiveTile(idx);
      window.setTimeout(() => setActiveTile((cur) => (cur === idx ? null : cur)), 170);
      inputIdxRef.current += 1;

      if (inputIdxRef.current === sequence.length) {
        const nextTile = Math.floor(Math.random() * 9);
        const nextSeq = [...sequence, nextTile];
        setPhase('watch');
        const nextTimer = window.setTimeout(() => {
          setSequence(nextSeq);
        }, 480);
        timersRef.current.push(nextTimer);
      }
    } else {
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
      <div className="text-sm font-medium text-[#94A3B8]">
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
                  ? 'bg-[#06B6D4] border-[#22D3EE] scale-[0.96]'
                  : isWrong
                    ? 'bg-[#F43F5E]/40 border-[#F43F5E] animate-nb-shake'
                    : 'bg-[#111622] border-[#1E293B] hover:border-[#334155]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
