import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import {
  CHANGE_PALETTE,
  generateChangeDetectionTrial,
  type ChangeDetectionTrial,
} from '../../core/generators';
import { computeCowanK, computeSignalDetection } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

type Stage = 'study' | 'retention' | 'probe' | 'feedback';

const TOTAL_TRIALS = 12;

export default function ChangeDetectionTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [trialNum, setTrialNum] = useState(1);
  const [trial, setTrial] = useState<ChangeDetectionTrial>(() => generateChangeDetectionTrial(1, 4));
  const [stage, setStage] = useState<Stage>('study');
  const [lastOutcome, setLastOutcome] = useState<'ok' | 'err' | null>(null);

  const stageRef = useRef<Stage>('study');
  const trialRef = useRef<ChangeDetectionTrial>(trial);
  const trialNumRef = useRef(1);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const falseAlarmsRef = useRef(0);
  const correctRejectionsRef = useRef(0);
  const finishedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  const runTrialSequence = useCallback(
    (num: number) => {
      const setSize = num <= 6 ? 4 : 5;
      const nextTrial = generateChangeDetectionTrial(num, setSize);
      trialRef.current = nextTrial;
      trialNumRef.current = num;
      setTrial(nextTrial);
      setTrialNum(num);
      setLastOutcome(null);

      stageRef.current = 'study';
      setStage('study');
      onLiveStat?.(dict.arena.round, `${num}/${TOTAL_TRIALS}`);

      scheduleTimeout(() => {
        if (finishedRef.current) return;
        stageRef.current = 'retention';
        setStage('retention');

        scheduleTimeout(() => {
          if (finishedRef.current) return;
          stageRef.current = 'probe';
          setStage('probe');
        }, 850);
      }, 520);
    },
    [dict.arena.round, onLiveStat, scheduleTimeout],
  );

  useEffect(() => {
    runTrialSequence(1);
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [runTrialSequence]);

  const handleAnswer = useCallback(
    (userSaysChanged: boolean) => {
      if (finishedRef.current || stageRef.current !== 'probe') return;
      stageRef.current = 'feedback';
      setStage('feedback');

      const cur = trialRef.current;
      const correct = userSaysChanged === cur.hasChanged;

      if (cur.hasChanged && userSaysChanged) hitsRef.current += 1;
      else if (cur.hasChanged && !userSaysChanged) missesRef.current += 1;
      else if (!cur.hasChanged && userSaysChanged) falseAlarmsRef.current += 1;
      else correctRejectionsRef.current += 1;

      if (correct) {
        sensory.success();
        setLastOutcome('ok');
      } else {
        sensory.error();
        setLastOutcome('err');
      }

      scheduleTimeout(() => {
        if (trialNumRef.current >= TOTAL_TRIALS) {
          if (finishedRef.current) return;
          finishedRef.current = true;
          const sdt = computeSignalDetection(
            hitsRef.current,
            missesRef.current,
            falseAlarmsRef.current,
            correctRejectionsRef.current,
          );
          // Mean set size across 6x4 + 6x5 trials is 4.5
          const cowanK = computeCowanK(4.5, sdt.hitRate, sdt.falseAlarmRate);
          const accuracy = Math.round(
            ((hitsRef.current + correctRejectionsRef.current) / TOTAL_TRIALS) * 100,
          );
          onComplete({
            rawValue: cowanK,
            secondaryMetrics: [
              { labelKey: 'dPrime', value: sdt.dPrime.toFixed(2) },
              { labelKey: 'accuracy', value: `${accuracy}%` },
              { labelKey: 'hits', value: `${hitsRef.current + correctRejectionsRef.current}/${TOTAL_TRIALS}` },
              { labelKey: 'falseAlarms', value: String(falseAlarmsRef.current) },
            ],
          });
        } else {
          runTrialSequence(trialNumRef.current + 1);
        }
      }, 480);
    },
    [onComplete, runTrialSequence, scheduleTimeout],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'a' || k === 'arrowleft') {
        e.preventDefault();
        handleAnswer(false);
      } else if (k === 'd' || k === 'arrowright') {
        e.preventDefault();
        handleAnswer(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAnswer]);

  const activeTokens =
    stage === 'study'
      ? trial.studyTokens
      : stage === 'probe' || stage === 'feedback'
        ? trial.probeTokens
        : [];
  const tokenBySlot = new Map(activeTokens.map((t) => [t.slotIndex, t]));

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center gap-5 select-none py-2">
      <div className="flex items-center justify-between w-full text-xs font-mono text-[var(--text-secondary)]">
        <span className="tabular-nums">
          {dict.arena.round} {trialNum}/{TOTAL_TRIALS}
        </span>
        <span className="font-semibold text-[var(--accent-primary)]">
          {stage === 'study' && dict.gameplay.changeStudy}
          {stage === 'retention' && dict.gameplay.changeRetention}
          {stage === 'probe' && dict.gameplay.changeProbe}
          {stage === 'feedback' && (lastOutcome === 'ok' ? dict.gameplay.hit : dict.gameplay.wrong)}
        </span>
        <span className="tabular-nums">N = {trial.setSize}</span>
      </div>

      {/* 4x4 Spatial Working Memory Array */}
      <div
        className={`relative w-full max-w-[300px] aspect-square rounded-2xl p-4 bg-[var(--surface-1)] border-2 transition-colors grid grid-cols-4 gap-3 ${
          lastOutcome === 'ok'
            ? 'border-emerald-500'
            : lastOutcome === 'err'
              ? 'border-rose-500'
              : 'border-[var(--border-subtle)]'
        }`}
      >
        {stage === 'retention' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-3xl font-mono text-[var(--text-muted)]">+</span>
          </div>
        )}
        {Array.from({ length: 16 }).map((_, slotIdx) => {
          const tok = tokenBySlot.get(slotIdx);
          const isHighlightChange =
            stage === 'feedback' && trial.hasChanged && trial.changedSlot === slotIdx;
          return (
            <div key={slotIdx} className="flex items-center justify-center">
              {tok ? (
                <div
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-lg transition-transform ${
                    isHighlightChange ? 'ring-4 ring-white scale-110' : ''
                  }`}
                  style={{ backgroundColor: CHANGE_PALETTE[tok.colorIdx] }}
                />
              ) : (
                <div className="w-2 h-2 rounded-full bg-[var(--border-subtle)] opacity-40" />
              )}
            </div>
          );
        })}
      </div>

      {/* Decision Controls */}
      <div className="w-full max-w-sm grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={stage !== 'probe'}
          onPointerDown={(e) => {
            e.preventDefault();
            handleAnswer(false);
          }}
          className="min-h-[54px] rounded-xl bg-[var(--surface-1)] border border-[var(--border-strong)] hover:border-[var(--accent-primary)] disabled:opacity-40 text-[var(--text-primary)] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>{dict.gameplay.changeSame}</span>
          <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--text-secondary)]">
            A
          </kbd>
        </button>
        <button
          type="button"
          disabled={stage !== 'probe'}
          onPointerDown={(e) => {
            e.preventDefault();
            handleAnswer(true);
          }}
          className="min-h-[54px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-[var(--accent-contrast)] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>{dict.gameplay.changeDifferent}</span>
          <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-black/20 text-[var(--accent-contrast)]">
            D
          </kbd>
        </button>
      </div>
    </div>
  );
}
