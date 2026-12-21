import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import { generateNBackSequence, type NBackSequenceItem } from '../../core/generators';
import { computeSignalDetection } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const TOTAL_STEPS = 20;
const N_VALUE = 2;
const STEP_INTERVAL_MS = 2100;

export default function NBackTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [sequence] = useState<NBackSequenceItem[]>(() =>
    generateNBackSequence(TOTAL_STEPS, N_VALUE),
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [litCell, setLitCell] = useState<number | null>(null);
  const [responded, setResponded] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<'none' | 'hit' | 'wrong'>('none');

  const hitsRef = useRef(0);
  const falseAlarmsRef = useRef(0);
  const missesRef = useRef(0);
  const respondedRef = useRef(false);
  const currentStepRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    const timers: number[] = [];

    const runStep = (idx: number) => {
      if (finishedRef.current) return;

      if (idx > N_VALUE && !respondedRef.current && sequence[idx - 1]?.isTarget) {
        missesRef.current += 1;
      }

      if (idx >= TOTAL_STEPS) {
        finishedRef.current = true;
        const totalTargets = sequence.filter((s) => s.isTarget).length;
        const totalEvaluated = TOTAL_STEPS - N_VALUE;
        const totalNonTargets = totalEvaluated - totalTargets;
        const correctNonTargets = Math.max(0, totalNonTargets - falseAlarmsRef.current);
        const accuracy = Math.max(
          0,
          Math.min(
            100,
            Math.round(((hitsRef.current + correctNonTargets) / totalEvaluated) * 100),
          ),
        );
        const sdt = computeSignalDetection(
          hitsRef.current,
          Math.max(0, totalTargets - hitsRef.current),
          falseAlarmsRef.current,
          correctNonTargets,
        );
        onComplete({
          rawValue: accuracy,
          secondaryMetrics: [
            { labelKey: 'dPrime', value: sdt.dPrime.toFixed(2) },
            { labelKey: 'hits', value: `${hitsRef.current}/${totalTargets}` },
            { labelKey: 'falseAlarms', value: String(falseAlarmsRef.current) },
          ],
        });
        return;
      }

      currentStepRef.current = idx;
      respondedRef.current = false;
      setResponded(false);
      setStatusFeedback('none');
      setStepIdx(idx);
      setLitCell(sequence[idx].cellIndex);
      sensory.click();

      const offTimer = window.setTimeout(() => {
        setLitCell(null);
      }, 720);

      const nextTimer = window.setTimeout(() => {
        runStep(idx + 1);
      }, STEP_INTERVAL_MS);

      timers.push(offTimer, nextTimer);
    };

    const startTimer = window.setTimeout(() => runStep(0), 350);
    timers.push(startTimer);

    return () => {
      finishedRef.current = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [onComplete, sequence]);

  useEffect(() => {
    onLiveStat?.(dict.arena.round, `${Math.min(TOTAL_STEPS, stepIdx + 1)}/${TOTAL_STEPS}`);
  }, [dict.arena.round, onLiveStat, stepIdx]);

  const handleMatchPress = useCallback(() => {
    const idx = currentStepRef.current;
    if (finishedRef.current || idx < N_VALUE || respondedRef.current) return;
    respondedRef.current = true;
    setResponded(true);

    if (sequence[idx]?.isTarget) {
      hitsRef.current += 1;
      setStatusFeedback('hit');
      sensory.hit(hitsRef.current);
    } else {
      falseAlarmsRef.current += 1;
      setStatusFeedback('wrong');
      sensory.error();
    }
  }, [sequence]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleMatchPress();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMatchPress]);

  const isWarmup = stepIdx < N_VALUE;

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-5 sm:p-8 select-none">
      <div className="text-sm text-[var(--text-secondary)]">
        {isWarmup ? dict.gameplay.nBackWarmup : dict.gameplay.nBackRule}
      </div>

      <div className="grid grid-cols-3 gap-2.5 w-full max-w-[280px] aspect-square my-auto">
        {Array.from({ length: 9 }, (_, idx) => {
          const isLit = litCell === idx;
          return (
            <div
              key={idx}
              className={`rounded-xl border transition-all duration-100 ${
                isLit
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-hover)] scale-[0.97]'
                  : 'bg-[var(--surface-1)] border-[var(--border-subtle)]'
              }`}
            />
          );
        })}
      </div>

      <div className="w-full max-w-xs flex flex-col items-center gap-2">
        <button
          type="button"
          disabled={isWarmup || responded}
          onPointerDown={(e) => {
            e.preventDefault();
            handleMatchPress();
          }}
          className={`w-full min-h-[54px] rounded-xl font-semibold text-base transition-colors ${
            statusFeedback === 'hit'
              ? 'bg-[#10B981] text-[#07090E]'
              : statusFeedback === 'wrong'
                ? 'bg-[#F43F5E] text-white'
                : isWarmup
                  ? 'bg-[var(--surface-2)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                  : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)]'
          }`}
        >
          {dict.gameplay.nBackMatch}
        </button>
      </div>
    </div>
  );
}
