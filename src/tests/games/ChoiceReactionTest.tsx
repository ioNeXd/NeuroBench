import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import { generateChoiceSequence } from '../../core/generators';
import { computeInverseEfficiencyScore, computeRobustRtStats } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const TOTAL_TRIALS = 16;
const PAD_KEYS = ['D', 'F', 'J', 'K'] as const;
const PAD_ALT_KEYS = ['1', '2', '3', '4'] as const;

export default function ChoiceReactionTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [sequence] = useState(() => generateChoiceSequence(TOTAL_TRIALS, 4));
  const [trialIndex, setTrialIndex] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [feedbackPad, setFeedbackPad] = useState<{ index: number; ok: boolean } | null>(null);

  const trialIndexRef = useRef(0);
  const activePadRef = useRef<number | null>(null);
  const stimStartRef = useRef(0);
  const rtsRef = useRef<number[]>([]);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const finishedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  const presentTrial = useCallback(
    (idx: number) => {
      setActivePad(null);
      activePadRef.current = null;
      const isi = 220 + Math.random() * 240;
      scheduleTimeout(() => {
        if (finishedRef.current) return;
        const target = sequence[idx];
        activePadRef.current = target;
        setActivePad(target);
        stimStartRef.current = performance.now();
        onLiveStat?.(dict.arena.round, `${idx + 1}/${TOTAL_TRIALS}`);
      }, isi);
    },
    [dict.arena.round, onLiveStat, scheduleTimeout, sequence],
  );

  useEffect(() => {
    presentTrial(0);
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [presentTrial]);

  const handlePress = useCallback(
    (padIdx: number) => {
      if (finishedRef.current || activePadRef.current === null) return;
      const target = activePadRef.current;
      const rt = Math.max(95, Math.round(performance.now() - stimStartRef.current));
      activePadRef.current = null;
      setActivePad(null);

      if (padIdx === target) {
        hitsRef.current += 1;
        rtsRef.current.push(rt);
        sensory.success();
        setFeedbackPad({ index: padIdx, ok: true });
      } else {
        missesRef.current += 1;
        sensory.error();
        setFeedbackPad({ index: padIdx, ok: false });
      }

      const nextIdx = trialIndexRef.current + 1;
      trialIndexRef.current = nextIdx;
      setTrialIndex(nextIdx);

      scheduleTimeout(() => {
        setFeedbackPad(null);
        if (nextIdx >= TOTAL_TRIALS) {
          if (finishedRef.current) return;
          finishedRef.current = true;
          const stats = computeRobustRtStats(rtsRef.current);
          const accuracy = Math.round((hitsRef.current / TOTAL_TRIALS) * 100);
          const baseMedian = stats.medianMs > 0 ? stats.medianMs : 720;
          const penalizedMedian = Math.round(baseMedian + missesRef.current * 35);
          const ies = computeInverseEfficiencyScore(baseMedian, accuracy / 100);
          onComplete({
            rawValue: penalizedMedian,
            secondaryMetrics: [
              { labelKey: 'accuracy', value: `${accuracy}%` },
              { labelKey: 'ies', value: `${ies} ms` },
              { labelKey: 'consistency', value: `${stats.consistencyScore}%` },
              { labelKey: 'misses', value: String(missesRef.current) },
            ],
          });
        } else {
          presentTrial(nextIdx);
        }
      }, 170);
    },
    [onComplete, presentTrial, scheduleTimeout],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toUpperCase();
      const idx = PAD_KEYS.indexOf(key as (typeof PAD_KEYS)[number]);
      if (idx !== -1) {
        e.preventDefault();
        handlePress(idx);
        return;
      }
      const altIdx = PAD_ALT_KEYS.indexOf(key as (typeof PAD_ALT_KEYS)[number]);
      if (altIdx !== -1) {
        e.preventDefault();
        handlePress(altIdx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePress]);

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-6 select-none py-4">
      <div className="text-center space-y-1">
        <div className="text-xs font-mono uppercase tracking-widest text-[var(--text-muted)] tabular-nums">
          {dict.arena.round} {Math.min(trialIndex + 1, TOTAL_TRIALS)}/{TOTAL_TRIALS}
        </div>
        <p className="text-sm text-[var(--text-secondary)]">{dict.gameplay.choicePrompt}</p>
      </div>

      {/* 4 Calibrated Stimulus-Response Pads */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[0, 1, 2, 3].map((idx) => {
          const isLit = activePad === idx;
          const isFb = feedbackPad?.index === idx;
          const padClass = isLit
            ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-[0_0_28px_rgba(6,182,212,0.45)] scale-[1.02]'
            : isFb
              ? feedbackPad.ok
                ? 'bg-emerald-500/20 border-emerald-500 text-[var(--text-primary)]'
                : 'bg-rose-500/20 border-rose-500 text-[var(--text-primary)]'
              : 'bg-[var(--surface-1)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';

          return (
            <button
              key={idx}
              type="button"
              aria-label={`Pad ${idx + 1} (${PAD_KEYS[idx]})`}
              onPointerDown={(e) => {
                e.preventDefault();
                handlePress(idx);
              }}
              className={`min-h-[128px] sm:min-h-[164px] rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-all duration-75 cursor-pointer ${padClass}`}
            >
              <div
                className={`w-8 h-8 rounded-full border-2 transition-transform ${
                  isLit
                    ? 'bg-[var(--accent-contrast)] border-[var(--accent-contrast)] scale-110'
                    : 'bg-transparent border-[var(--border-strong)]'
                }`}
              />
              <div className="flex items-center gap-1.5 font-mono text-sm font-bold">
                <span>{PAD_KEYS[idx]}</span>
                <span className="opacity-60">/</span>
                <span>{PAD_ALT_KEYS[idx]}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Progress Strip */}
      <div className="w-full max-w-md h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
        <div
          className="h-full bg-[var(--accent-primary)] transition-all duration-150"
          style={{ width: `${(trialIndex / TOTAL_TRIALS) * 100}%` }}
        />
      </div>
    </div>
  );
}
