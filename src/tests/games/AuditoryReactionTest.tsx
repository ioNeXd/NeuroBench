import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const TOTAL_ROUNDS = 5;

export default function AuditoryReactionTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [phase, setPhase] = useState<'wait' | 'cue' | 'tooEarly' | 'between'>('wait');
  const [round, setRound] = useState(1);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [visualAssist, setVisualAssist] = useState(false);

  const timesRef = useRef<number[]>([]);
  const cueTimeRef = useRef<number>(0);
  const falseStartsRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const scheduleRound = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhase('wait');
    const delay = 1500 + Math.random() * 2500;
    timerRef.current = window.setTimeout(() => {
      sensory.auditoryCue();
      cueTimeRef.current = performance.now();
      setPhase('cue');
    }, delay);
  }, []);

  useEffect(() => {
    scheduleRound();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [scheduleRound]);

  useEffect(() => {
    onLiveStat?.(dict.arena.round, `${round}/${TOTAL_ROUNDS}`);
  }, [dict.arena.round, onLiveStat, round]);

  const handleAction = useCallback(() => {
    if (phase === 'wait') {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      falseStartsRef.current += 1;
      sensory.error();
      setPhase('tooEarly');
      return;
    }

    if (phase === 'tooEarly' || phase === 'between') {
      sensory.click();
      scheduleRound();
      return;
    }

    if (phase === 'cue') {
      const rt = Math.max(70, Math.round(performance.now() - cueTimeRef.current));
      timesRef.current.push(rt);
      setLastMs(rt);
      sensory.hit(timesRef.current.length);

      if (timesRef.current.length >= TOTAL_ROUNDS) {
        const avg = Math.round(
          timesRef.current.reduce((s, n) => s + n, 0) / timesRef.current.length,
        );
        const best = Math.min(...timesRef.current);
        onComplete({
          rawValue: avg,
          secondaryMetrics: [
            { labelKey: 'bestRound', value: `${best} ms` },
            { labelKey: 'falseStarts', value: String(falseStartsRef.current) },
          ],
        });
      } else {
        setRound(timesRef.current.length + 1);
        setPhase('between');
      }
    }
  }, [onComplete, phase, scheduleRound]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAction]);

  return (
    <div className="flex-1 flex flex-col">
      <div className="px-4 py-2.5 border-b border-[#1E293B] flex items-center justify-between bg-[#111622]/60">
        <span className="text-xs text-[#94A3B8] flex items-center gap-1.5">
          <Volume2 className="w-3.5 h-3.5 text-[#06B6D4]" />
          <span>660 Hz Web Audio</span>
        </span>
        <button
          type="button"
          onClick={() => setVisualAssist((v) => !v)}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            visualAssist
              ? 'bg-[#06B6D4]/20 text-[#22D3EE] border border-[#06B6D4]/50'
              : 'bg-[#171E2E] text-[#94A3B8] border border-[#1E293B]'
          }`}
        >
          {dict.gameplay.visualCueToggle}: {visualAssist ? 'ON' : 'OFF'}
        </button>
      </div>

      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          handleAction();
        }}
        className={`flex-1 w-full flex flex-col items-center justify-center p-8 text-center select-none touch-manipulation transition-colors duration-75 ${
          phase === 'cue' && visualAssist
            ? 'bg-[#06B6D4]/25 text-[#F1F5F9]'
            : phase === 'tooEarly'
              ? 'bg-[#F43F5E]/15 text-[#F1F5F9]'
              : 'bg-[#0B0E17] text-[#F1F5F9]'
        }`}
      >
        {phase === 'wait' && (
          <>
            <div className="w-20 h-20 rounded-full border border-[#1E293B] bg-[#111622] flex items-center justify-center mb-5">
              <Volume2 className="w-8 h-8 text-[#06B6D4]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold mb-1">
              {dict.gameplay.waitForTone}
            </div>
            <div className="text-xs font-mono text-[#64748B]">
              {dict.arena.round} {round} / {TOTAL_ROUNDS}
            </div>
          </>
        )}

        {phase === 'cue' && (
          <>
            <div
              className={`w-24 h-24 rounded-full border-2 flex items-center justify-center mb-5 ${
                visualAssist
                  ? 'border-[#22D3EE] bg-[#06B6D4]/25 scale-105'
                  : 'border-[#1E293B] bg-[#111622]'
              }`}
            >
              <Volume2 className="w-10 h-10 text-[#22D3EE]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold">
              {visualAssist ? dict.gameplay.tonePlayed : dict.gameplay.waitForTone}
            </div>
          </>
        )}

        {phase === 'tooEarly' && (
          <div className="animate-nb-shake">
            <div className="text-2xl sm:text-3xl font-bold text-[#F43F5E] mb-2">
              {dict.gameplay.tooEarly}
            </div>
            <div className="text-sm text-[#94A3B8]">{dict.gameplay.tapToContinue}</div>
          </div>
        )}

        {phase === 'between' && lastMs !== null && (
          <div className="animate-nb-pop">
            <div className="text-5xl font-mono font-bold text-[#22D3EE] tabular-nums mb-2">
              {lastMs} ms
            </div>
            <div className="text-sm text-[#94A3B8]">{dict.gameplay.tapToContinue}</div>
          </div>
        )}
      </button>
    </div>
  );
}
