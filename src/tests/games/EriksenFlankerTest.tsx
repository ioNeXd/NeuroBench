import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { sensory } from '../../core/audio';
import { median } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

type Direction = 'left' | 'right';
type TrialType = 'congruent' | 'incongruent' | 'neutral';

interface FlankerTrial {
  id: number;
  target: Direction;
  flanker: Direction | null;
  type: TrialType;
  shownAt: number;
}

const DURATION_MS = 30000;

function nextTrial(id: number): FlankerTrial {
  const target: Direction = Math.random() < 0.5 ? 'left' : 'right';
  const r = Math.random();
  let type: TrialType = 'incongruent';
  let flanker: Direction | null = target === 'left' ? 'right' : 'left';
  if (r < 0.35) {
    type = 'congruent';
    flanker = target;
  } else if (r < 0.5) {
    type = 'neutral';
    flanker = null;
  }
  return { id, target, flanker, type, shownAt: performance.now() };
}

export default function EriksenFlankerTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [trial, setTrial] = useState<FlankerTrial>(() => nextTrial(1));
  const [timeLeftMs, setTimeLeftMs] = useState(DURATION_MS);
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'err'>('idle');
  const [hitsDisplay, setHitsDisplay] = useState(0);
  const feedbackTimerRef = useRef<number | null>(null);

  const statsRef = useRef({
    hits: 0,
    misses: 0,
    congruentRts: [] as number[],
    incongruentRts: [] as number[],
    combo: 0,
    finished: false,
    startedAt: performance.now(),
  });

  const finishRun = useCallback(() => {
    const s = statsRef.current;
    if (s.finished) return;
    s.finished = true;

    const total = s.hits + s.misses;
    const accuracy = total > 0 ? Math.round((s.hits / total) * 100) : 0;
    const medCong = s.congruentRts.length > 0 ? median(s.congruentRts) : null;
    const medIncong = s.incongruentRts.length > 0 ? median(s.incongruentRts) : null;
    const flankerEffect =
      medCong !== null && medIncong !== null ? Math.round(medIncong - medCong) : 0;
    const netScore = Math.max(0, s.hits - s.misses * 1.5);

    onComplete({
      rawValue: Math.round(netScore),
      secondaryMetrics: [
        { labelKey: 'accuracy', value: `${accuracy}%` },
        { labelKey: 'hits', value: String(s.hits) },
        { labelKey: 'flankerCost', value: `${flankerEffect >= 0 ? '+' : ''}${flankerEffect} ms` },
      ],
    });
  }, [onComplete]);

  useEffect(() => {
    statsRef.current.startedAt = performance.now();
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - statsRef.current.startedAt;
      const rem = Math.max(0, DURATION_MS - elapsed);
      setTimeLeftMs(rem);
      onLiveStat?.(dict.arena.timeLeft, `${(rem / 1000).toFixed(1)}s`);
      if (rem <= 0) {
        window.clearInterval(interval);
        finishRun();
      }
    }, 80);
    return () => {
      statsRef.current.finished = true;
      window.clearInterval(interval);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, [dict.arena.timeLeft, finishRun, onLiveStat]);

  const handleAnswer = useCallback(
    (choice: Direction) => {
      const s = statsRef.current;
      if (s.finished) return;

      const rt = Math.max(80, Math.round(performance.now() - trial.shownAt));
      if (choice === trial.target) {
        s.hits += 1;
        s.combo += 1;
        setHitsDisplay(s.hits);
        if (trial.type === 'congruent') s.congruentRts.push(rt);
        if (trial.type === 'incongruent') s.incongruentRts.push(rt);
        sensory.hit(s.combo);
        setFeedback('ok');
      } else {
        s.misses += 1;
        s.combo = 0;
        sensory.error();
        setFeedback('err');
      }

      setTrial((prev) => nextTrial(prev.id + 1));
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => setFeedback('idle'), 130);
    },
    [trial],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleAnswer('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleAnswer('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAnswer]);

  const renderGlyph = (dir: Direction | null, isCenter: boolean) => {
    const colorClass = isCenter ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]';
    if (dir === null) {
      return (
        <span className="w-9 h-1 rounded-full bg-[var(--border-strong)] inline-block" aria-hidden="true" />
      );
    }
    return dir === 'left' ? (
      <ArrowLeft className={`w-10 h-10 sm:w-12 sm:h-12 stroke-[2.5] ${colorClass}`} aria-hidden="true" />
    ) : (
      <ArrowRight className={`w-10 h-10 sm:w-12 sm:h-12 stroke-[2.5] ${colorClass}`} aria-hidden="true" />
    );
  };

  const progressPct = Math.max(0, Math.min(100, (timeLeftMs / DURATION_MS) * 100));

  return (
    <div className="flex-1 flex flex-col justify-between p-5 sm:p-8 select-none nb-instrument-grid">
      <div className="w-full max-w-xl mx-auto">
        <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)] mb-2">
          <span>{dict.gameplay.flankerPrompt}</span>
          <span className="tabular-nums">
            {hitsDisplay} {dict.metrics.hits.toLowerCase()}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[var(--surface-2)] overflow-hidden">
          <div
            className="h-full bg-[var(--accent-primary)] transition-[width] duration-75"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center my-6">
        <div
          key={trial.id}
          className={`px-6 sm:px-10 py-8 sm:py-10 rounded-xl bg-[var(--surface-1)] border transition-colors animate-nb-pop ${
            feedback === 'ok'
              ? 'border-[var(--state-success)]'
              : feedback === 'err'
                ? 'border-[var(--state-error)] animate-nb-shake'
                : 'border-[var(--border-subtle)]'
          }`}
        >
          <div className="flex items-center justify-center gap-2 sm:gap-4" aria-live="polite">
            <div className="flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14">
              {renderGlyph(trial.flanker, false)}
            </div>
            <div className="flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14">
              {renderGlyph(trial.flanker, false)}
            </div>
            <div className="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-[var(--surface-2)] border border-[var(--accent-primary)]">
              {renderGlyph(trial.target, true)}
            </div>
            <div className="flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14">
              {renderGlyph(trial.flanker, false)}
            </div>
            <div className="flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14">
              {renderGlyph(trial.flanker, false)}
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-md mx-auto grid grid-cols-2 gap-3.5">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            handleAnswer('left');
          }}
          className="min-h-[60px] rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] active:scale-[0.98] border border-[var(--border-strong)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] font-semibold text-base flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>{dict.gameplay.directionLeft}</span>
          <span className="hidden sm:inline text-xs font-mono text-[var(--text-muted)] ml-1">[A]</span>
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            handleAnswer('right');
          }}
          className="min-h-[60px] rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] active:scale-[0.98] border border-[var(--border-strong)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] font-semibold text-base flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <span>{dict.gameplay.directionRight}</span>
          <ArrowRight className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span className="hidden sm:inline text-xs font-mono text-[var(--text-muted)] ml-1">[D]</span>
        </button>
      </div>
    </div>
  );
}
