import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import { generateSimonTrial, type SimonTrial } from '../../core/generators';
import { computeInverseEfficiencyScore, median } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const DURATION_MS = 30000;

export default function SimonTaskTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [trial, setTrial] = useState<SimonTrial>(() => generateSimonTrial(1));
  const [timeLeftMs, setTimeLeftMs] = useState(DURATION_MS);
  const [feedback, setFeedback] = useState<'ok' | 'err' | null>(null);

  const trialRef = useRef<SimonTrial>(trial);
  const stimStartRef = useRef(performance.now());
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const congRtsRef = useRef<number[]>([]);
  const incongRtsRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    stimStartRef.current = start;
    const interval = window.setInterval(() => {
      const rem = Math.max(0, DURATION_MS - (performance.now() - start));
      setTimeLeftMs(rem);
      onLiveStat?.(dict.arena.timeLeft, `${Math.ceil(rem / 1000)}s`);
      if (rem <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        window.clearInterval(interval);
        const total = hitsRef.current + missesRef.current;
        const accuracy = total > 0 ? Math.round((hitsRef.current / total) * 100) : 0;
        const allRts = [...congRtsRef.current, ...incongRtsRef.current];
        const medRt = allRts.length > 0 ? median(allRts) : 0;
        const ies = computeInverseEfficiencyScore(medRt, accuracy / 100);
        const simonCost =
          incongRtsRef.current.length > 0 && congRtsRef.current.length > 0
            ? Math.round(median(incongRtsRef.current) - median(congRtsRef.current))
            : 0;
        const netScore = Math.max(0, Math.round(hitsRef.current - missesRef.current * 1.5));
        onComplete({
          rawValue: netScore,
          secondaryMetrics: [
            { labelKey: 'accuracy', value: `${accuracy}%` },
            { labelKey: 'simonCost', value: `${simonCost >= 0 ? '+' : ''}${simonCost} ms` },
            { labelKey: 'ies', value: `${ies} ms` },
            { labelKey: 'hits', value: String(hitsRef.current) },
          ],
        });
      }
    }, 80);

    return () => {
      window.clearInterval(interval);
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    };
  }, [dict.arena.timeLeft, onComplete, onLiveStat]);

  const answer = useCallback((side: 'left' | 'right') => {
    if (finishedRef.current) return;
    const cur = trialRef.current;
    const rt = Math.max(100, Math.round(performance.now() - stimStartRef.current));

    if (side === cur.correctSide) {
      hitsRef.current += 1;
      if (cur.isCongruent) congRtsRef.current.push(rt);
      else incongRtsRef.current.push(rt);
      sensory.success();
      setFeedback('ok');
    } else {
      missesRef.current += 1;
      sensory.error();
      setFeedback('err');
    }

    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 160);

    const next = generateSimonTrial(cur.id + 1);
    trialRef.current = next;
    stimStartRef.current = performance.now();
    setTrial(next);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'a' || k === 'arrowleft') {
        e.preventDefault();
        answer('left');
      } else if (k === 'd' || k === 'arrowright') {
        e.preventDefault();
        answer('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answer]);

  const progressPct = (timeLeftMs / DURATION_MS) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-5 select-none py-2">
      {/* Rule Key Header */}
      <div className="w-full flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="w-3.5 h-3.5 rounded-full bg-cyan-400 inline-block" />
          {dict.gameplay.simonRuleLeft}
        </span>
        <span className="text-[var(--border-strong)]">·</span>
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="w-3.5 h-3.5 bg-amber-400 rotate-45 inline-block" />
          {dict.gameplay.simonRuleRight}
        </span>
      </div>

      {/* Timer Bar */}
      <div className="w-full h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
        <div
          className="h-full bg-[var(--accent-primary)] transition-[width] duration-75"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Lateralized Stimulus Stage */}
      <div
        className={`w-full min-h-[210px] rounded-2xl bg-[var(--surface-1)] border-2 transition-colors grid grid-cols-3 items-center px-6 ${
          feedback === 'ok'
            ? 'border-emerald-500'
            : feedback === 'err'
              ? 'border-rose-500'
              : 'border-[var(--border-subtle)]'
        }`}
      >
        <div className="flex items-center justify-center">
          {trial.displaySide === 'left' && (
            <SimonGlyph side={trial.correctSide} />
          )}
        </div>
        <div className="flex items-center justify-center text-2xl font-mono text-[var(--text-muted)]">
          +
        </div>
        <div className="flex items-center justify-center">
          {trial.displaySide === 'right' && (
            <SimonGlyph side={trial.correctSide} />
          )}
        </div>
      </div>

      {/* Left / Right Response Buttons */}
      <div className="w-full max-w-md grid grid-cols-2 gap-3">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            answer('left');
          }}
          className="min-h-[58px] rounded-xl bg-[var(--surface-1)] border-2 border-cyan-500/60 hover:border-cyan-400 text-[var(--text-primary)] font-semibold flex items-center justify-center gap-2.5 active:scale-95 transition-transform cursor-pointer"
        >
          <span className="w-3.5 h-3.5 rounded-full bg-cyan-400" />
          <span>{dict.gameplay.directionLeft}</span>
          <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--text-secondary)]">
            A
          </kbd>
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            answer('right');
          }}
          className="min-h-[58px] rounded-xl bg-[var(--surface-1)] border-2 border-amber-500/60 hover:border-amber-400 text-[var(--text-primary)] font-semibold flex items-center justify-center gap-2.5 active:scale-95 transition-transform cursor-pointer"
        >
          <span className="w-3.5 h-3.5 bg-amber-400 rotate-45" />
          <span>{dict.gameplay.directionRight}</span>
          <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--text-secondary)]">
            D
          </kbd>
        </button>
      </div>
    </div>
  );
}

function SimonGlyph({ side }: { side: 'left' | 'right' }) {
  if (side === 'left') {
    return (
      <div
        aria-label="Cyan Circle"
        className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-cyan-400 shadow-[0_0_24px_rgba(34,211,238,0.45)] border-4 border-cyan-200"
      />
    );
  }
  return (
    <div
      aria-label="Amber Diamond"
      className="w-14 h-14 sm:w-16 sm:h-16 bg-amber-400 rotate-45 rounded-lg shadow-[0_0_24px_rgba(251,191,36,0.45)] border-4 border-amber-200"
    />
  );
}
