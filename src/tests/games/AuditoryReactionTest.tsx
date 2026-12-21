import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { sensory } from '../../core/audio';
import { computeRobustRtStats } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const TOTAL_ROUNDS = 5;

export default function AuditoryReactionTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { activeAccount, dict } = useBenchmarkStore();
  const [phase, setPhase] = useState<'wait' | 'cue' | 'tooEarly' | 'between'>('wait');
  const [round, setRound] = useState(1);
  const [lastMs, setLastMs] = useState<number | null>(null);
  // Automatically enable visual cue assist if sound is muted so players are never stuck waiting
  const [visualAssist, setVisualAssist] = useState(() => !activeAccount.soundEnabled);

  const timesRef = useRef<number[]>([]);
  const cueTimeRef = useRef<number>(0);
  const falseStartsRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!activeAccount.soundEnabled) {
      setVisualAssist(true);
    }
  }, [activeAccount.soundEnabled]);

  const scheduleRound = useCallback(() => {
    if (finishedRef.current) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhase('wait');
    const delay = 1500 + Math.random() * 2500;
    timerRef.current = window.setTimeout(() => {
      if (finishedRef.current) return;
      sensory.auditoryCue();
      cueTimeRef.current = performance.now();
      setPhase('cue');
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

  return (
    <div className="flex-1 flex flex-col">
      <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--surface-1)]">
        <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
          <Volume2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>660 Hz Web Audio</span>
        </span>
        <button
          type="button"
          aria-pressed={visualAssist}
          onClick={() => setVisualAssist((v) => !v)}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            visualAssist
              ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--accent-primary)]'
              : 'bg-[var(--surface-2)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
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
            ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
            : phase === 'tooEarly'
              ? 'bg-[#F43F5E]/15 text-[var(--text-primary)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
        }`}
      >
        {phase === 'wait' && (
          <>
            <div className="w-20 h-20 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-1)] flex items-center justify-center mb-5">
              <Volume2 className="w-8 h-8 text-[var(--accent-primary)]" aria-hidden="true" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold mb-1">
              {dict.gameplay.waitForTone}
            </div>
            <div className="text-xs font-mono text-[var(--text-muted)]">
              {dict.arena.round} {round} / {TOTAL_ROUNDS}
            </div>
          </>
        )}

        {phase === 'cue' && (
          <>
            <div
              className={`w-24 h-24 rounded-full border-2 flex items-center justify-center mb-5 ${
                visualAssist
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] scale-105'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-1)]'
              }`}
            >
              <Volume2 className="w-10 h-10 text-[var(--accent-primary)]" aria-hidden="true" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold">
              {visualAssist ? dict.gameplay.tonePlayed : dict.gameplay.waitForTone}
            </div>
          </>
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
            <div className="text-5xl font-mono font-bold text-[var(--accent-primary)] tabular-nums mb-2">
              {lastMs} ms
            </div>
            <div className="text-sm text-[var(--text-secondary)]">{dict.gameplay.tapToContinue}</div>
          </div>
        )}
      </button>
    </div>
  );
}
