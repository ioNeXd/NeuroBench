import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import { computeRobustRtStats } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

type Phase = 'waiting' | 'active' | 'early' | 'between';

const TOTAL_ROUNDS = 8;

export default function PvtVigilanceTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [phase, setPhase] = useState<Phase>('waiting');
  const [round, setRound] = useState(1);
  const [elapsedLiveMs, setElapsedLiveMs] = useState(0);
  const [lastRt, setLastRt] = useState<number | null>(null);
  const [falseStarts, setFalseStarts] = useState(0);

  const timesRef = useRef<number[]>([]);
  const falseStartsRef = useRef(0);
  const stimulusStartRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const phaseRef = useRef<Phase>('waiting');
  const roundRef = useRef(1);
  const finishedRef = useRef(false);

  const setPhaseSync = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  const stopLoops = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const scheduleSignal = useCallback(() => {
    stopLoops();
    setPhaseSync('waiting');
    setElapsedLiveMs(0);
    // Authentic PVT random foreperiod (1.4s - 4.2s)
    const delay = 1400 + Math.random() * 2800;
    timerRef.current = window.setTimeout(() => {
      stimulusStartRef.current = performance.now();
      setPhaseSync('active');
      const tick = () => {
        if (phaseRef.current !== 'active') return;
        setElapsedLiveMs(Math.round(performance.now() - stimulusStartRef.current));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }, delay);
  }, [stopLoops]);

  useEffect(() => {
    onLiveStat?.(dict.arena.round, `1/${TOTAL_ROUNDS}`);
    scheduleSignal();
    return () => {
      stopLoops();
    };
  }, [dict.arena.round, onLiveStat, scheduleSignal, stopLoops]);

  const handleTrigger = useCallback(() => {
    if (finishedRef.current) return;
    const current = phaseRef.current;

    if (current === 'waiting') {
      stopLoops();
      falseStartsRef.current += 1;
      setFalseStarts(falseStartsRef.current);
      sensory.error();
      setPhaseSync('early');
      return;
    }

    if (current === 'active') {
      const rt = Math.max(90, Math.round(performance.now() - stimulusStartRef.current));
      stopLoops();
      setElapsedLiveMs(rt);
      timesRef.current.push(rt);
      setLastRt(rt);
      if (rt > 500) {
        sensory.click();
      } else {
        sensory.success();
      }

      if (timesRef.current.length >= TOTAL_ROUNDS) {
        finishedRef.current = true;
        const stats = computeRobustRtStats(timesRef.current, 500);
        onComplete({
          rawValue: stats.medianMs,
          secondaryMetrics: [
            { labelKey: 'bestRound', value: `${stats.bestMs} ms` },
            { labelKey: 'lapses', value: String(stats.lapses) },
            { labelKey: 'consistency', value: `${stats.consistencyScore}%` },
            { labelKey: 'falseStarts', value: String(falseStartsRef.current) },
          ],
        });
        return;
      }

      const nextRound = roundRef.current + 1;
      roundRef.current = nextRound;
      setRound(nextRound);
      onLiveStat?.(dict.arena.round, `${nextRound}/${TOTAL_ROUNDS}`);
      setPhaseSync('between');
      return;
    }

    if (current === 'early' || current === 'between') {
      sensory.click();
      scheduleSignal();
    }
  }, [dict.arena.round, onComplete, onLiveStat, scheduleSignal, stopLoops]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleTrigger();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTrigger]);

  const stageStyle =
    phase === 'active'
      ? 'bg-rose-950/90 border-rose-500/80'
      : phase === 'early'
        ? 'bg-amber-950/70 border-amber-500/70'
        : 'bg-[var(--surface-1)] border-[var(--border-subtle)]';

  const isLapse = elapsedLiveMs > 500;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={dict.tests['pvt-vigilance'].name}
      onPointerDown={(e) => {
        e.preventDefault();
        handleTrigger();
      }}
      className={`w-full h-full min-h-[380px] rounded-2xl border-2 flex flex-col items-center justify-center text-center p-6 select-none cursor-pointer transition-colors duration-75 ${stageStyle}`}
    >
      <div className="mb-5 flex items-center gap-2">
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
          <span
            key={i}
            className={`h-2 w-7 rounded-full transition-colors ${
              i < timesRef.current.length
                ? timesRef.current[i] > 500
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
                : i === timesRef.current.length
                  ? 'bg-[var(--accent-primary)]'
                  : 'bg-[var(--border-strong)]'
            }`}
          />
        ))}
      </div>

      {/* Calibrated PVT LED Counter Frame */}
      <div className="w-64 sm:w-72 h-28 rounded-xl bg-slate-950 border-2 border-slate-800 flex items-center justify-center shadow-inner">
        {phase === 'waiting' && (
          <div className="flex items-center gap-2 text-slate-600 font-mono text-2xl tracking-widest">
            <span>···</span>
          </div>
        )}
        {phase === 'active' && (
          <div
            className={`font-mono text-5xl sm:text-6xl font-bold tabular-nums tracking-tight ${
              isLapse ? 'text-amber-400' : 'text-rose-400'
            }`}
          >
            {String(elapsedLiveMs).padStart(3, '0')}
            <span className="text-xl ml-1.5 opacity-80">ms</span>
          </div>
        )}
        {phase === 'early' && (
          <div className="font-mono text-2xl font-bold text-amber-400 uppercase tracking-wider">
            FS · {falseStarts}
          </div>
        )}
        {phase === 'between' && lastRt !== null && (
          <div
            className={`font-mono text-5xl font-bold tabular-nums ${
              lastRt > 500 ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {lastRt}
            <span className="text-xl ml-1.5 opacity-80">ms</span>
          </div>
        )}
      </div>

      <p
        className={`mt-6 text-lg sm:text-xl font-semibold ${
          phase === 'active' || phase === 'early' ? 'text-white' : 'text-[var(--text-primary)]'
        }`}
      >
        {phase === 'waiting' && dict.gameplay.pvtWaitCounter}
        {phase === 'active' && dict.gameplay.pvtStopCounter}
        {phase === 'early' && dict.gameplay.tooEarly}
        {phase === 'between' && `${dict.arena.round} ${round - 1}/${TOTAL_ROUNDS}`}
      </p>

      <p
        className={`mt-2 text-xs ${
          phase === 'active' || phase === 'early' ? 'text-slate-200' : 'text-[var(--text-secondary)]'
        }`}
      >
        {phase === 'early' || phase === 'between'
          ? dict.gameplay.tapToContinue
          : dict.tests['pvt-vigilance'].controls}
      </p>
    </div>
  );
}
