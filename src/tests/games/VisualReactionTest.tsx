import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import { computeRobustRtStats } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const TOTAL_ROUNDS = 5;

export default function VisualReactionTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [phase, setPhase] = useState<'wait' | 'go' | 'tooEarly' | 'between'>('wait');
  const [round, setRound] = useState(1);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [falseStarts, setFalseStarts] = useState(0);

  const timesRef = useRef<number[]>([]);
  const goTimeRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const falseStartsRef = useRef(0);
  const finishedRef = useRef(false);

  const scheduleRound = useCallback(() => {
    if (finishedRef.current) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhase('wait');
    const delay = 1400 + Math.random() * 2400;
    timerRef.current = window.setTimeout(() => {
      if (finishedRef.current) return;
      goTimeRef.current = performance.now();
      setPhase('go');
    }, delay);
  }, []);

  useEffect(() => {
    scheduleRound();
    return () => {
      finishedRef.current = true;
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [scheduleRound]);

  useEffect(() => {
    onLiveStat?.(dict.arena.round, `${round}/${TOTAL_ROUNDS}`);
  }, [dict.arena.round, onLiveStat, round]);

  const handleAction = useCallback(() => {
    if (finishedRef.current) return;

    if (phase === 'wait') {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      falseStartsRef.current += 1;
      setFalseStarts(falseStartsRef.current);
      sensory.error();
      setPhase('tooEarly');
      return;
    }

    if (phase === 'tooEarly' || phase === 'between') {
      sensory.click();
      scheduleRound();
      return;
    }

    if (phase === 'go') {
      const rt = Math.max(80, Math.round(performance.now() - goTimeRef.current));
      timesRef.current.push(rt);
      setLastMs(rt);
      sensory.hit(timesRef.current.length);

      if (timesRef.current.length >= TOTAL_ROUNDS) {
        finishedRef.current = true;
        const stats = computeRobustRtStats(timesRef.current);
        onComplete({
          rawValue: stats.medianMs,
          secondaryMetrics: [
            { labelKey: 'bestRound', value: `${stats.bestMs} ms` },
            { labelKey: 'consistency', value: `${stats.consistencyScore}% (±${stats.madMs} ms)` },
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

  const bgClass =
    phase === 'go'
      ? 'bg-[#10B981] text-[#07090E]'
      : phase === 'tooEarly'
        ? 'bg-[#F43F5E]/15 border-2 border-[#F43F5E] text-[var(--text-primary)]'
        : phase === 'between'
          ? 'bg-[var(--surface-1)] text-[var(--text-primary)]'
          : 'bg-[#F59E0B]/14 text-[var(--text-primary)]';

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        handleAction();
      }}
      className={`flex-1 w-full flex flex-col items-center justify-center p-8 text-center select-none touch-manipulation transition-colors duration-75 ${bgClass}`}
    >
      {phase === 'wait' && (
        <>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--state-warning)] mb-2">
            {dict.arena.round} {round} / {TOTAL_ROUNDS}
          </div>
          <div className="text-3xl sm:text-4xl font-bold">{dict.gameplay.waitForGreen}</div>
        </>
      )}

      {phase === 'go' && (
        <div className="text-5xl sm:text-6xl font-bold tracking-tight">
          {dict.gameplay.tapNow}
        </div>
      )}

      {phase === 'tooEarly' && (
        <div className="animate-nb-shake">
          <div className="text-2xl sm:text-3xl font-bold text-[var(--state-error)] mb-2">
            {dict.gameplay.tooEarly}
          </div>
          <div className="text-sm text-[var(--text-secondary)]">{dict.gameplay.tapToContinue}</div>
        </div>
      )}

      {phase === 'between' && lastMs !== null && (
        <div className="animate-nb-pop">
          <div className="text-5xl sm:text-6xl font-mono font-bold text-[var(--accent-primary)] tabular-nums mb-2">
            {lastMs} ms
          </div>
          <div className="text-sm text-[var(--text-secondary)]">
            {dict.gameplay.tapToContinue} · {dict.arena.round} {round}/{TOTAL_ROUNDS}
          </div>
          {falseStarts > 0 && (
            <div className="text-xs text-[var(--text-muted)] mt-2">
              {dict.metrics.falseStarts}: {falseStarts}
            </div>
          )}
        </div>
      )}
    </button>
  );
}
