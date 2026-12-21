import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import {
  generateStroopTrial,
  STROOP_COLORS,
  type StroopColorKey,
  type StroopTrial,
} from '../../core/generators';
import { computeInverseEfficiencyScore, computeRobustRtStats } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const DURATION_SEC = 30;

export default function StroopTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [trial, setTrial] = useState<StroopTrial>(() => generateStroopTrial());
  const [timeLeft, setTimeLeft] = useState(DURATION_SEC);
  const [score, setScore] = useState(0);
  const [shake, setShake] = useState(false);

  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const trialStartRef = useRef(performance.now());
  const decisionsRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const startMs = performance.now();
    const tick = window.setInterval(() => {
      const rem = Math.max(0, DURATION_SEC - (performance.now() - startMs) / 1000);
      setTimeLeft(Math.ceil(rem));
      if (rem <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        window.clearInterval(tick);
        if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
        const total = hitsRef.current + missesRef.current;
        const accRatio = total > 0 ? hitsRef.current / total : 0;
        const accuracy = Math.round(accRatio * 100);
        const rtStats = computeRobustRtStats(decisionsRef.current);
        const ies = rtStats.medianMs > 0 ? computeInverseEfficiencyScore(rtStats.medianMs, accRatio) : 0;
        const net = Math.max(0, hitsRef.current - missesRef.current);
        onComplete({
          rawValue: net,
          secondaryMetrics: [
            { labelKey: 'accuracy', value: `${accuracy}%` },
            { labelKey: 'avgDecision', value: rtStats.medianMs > 0 ? `${rtStats.medianMs} ms` : '--' },
            { labelKey: 'ies', value: ies > 0 ? `${ies} ms` : '--' },
          ],
        });
      }
    }, 100);
    return () => {
      finishedRef.current = true;
      window.clearInterval(tick);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, [onComplete]);

  useEffect(() => {
    onLiveStat?.(dict.arena.timeLeft, `${timeLeft}s · ${score} pts`);
  }, [dict.arena.timeLeft, onLiveStat, score, timeLeft]);

  const pickColor = useCallback(
    (chosen: StroopColorKey) => {
      if (finishedRef.current) return;
      const dt = Math.round(performance.now() - trialStartRef.current);
      decisionsRef.current.push(dt);
      trialStartRef.current = performance.now();

      if (chosen === trial.inkKey) {
        hitsRef.current += 1;
        sensory.hit(hitsRef.current);
      } else {
        missesRef.current += 1;
        sensory.error();
        setShake(true);
        if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => setShake(false), 180);
      }
      setScore(Math.max(0, hitsRef.current - missesRef.current));
      setTrial(generateStroopTrial());
    },
    [trial.inkKey],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const match = STROOP_COLORS.find((c) => c.shortcut === e.key);
      if (match) {
        e.preventDefault();
        pickColor(match.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pickColor]);

  const inkHex = STROOP_COLORS.find((c) => c.key === trial.inkKey)?.hex ?? '#06B6D4';

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-6 sm:p-8 select-none">
      <div className="text-sm text-[var(--text-secondary)]">{dict.gameplay.chooseInkColor}</div>

      <div className={`my-auto text-center ${shake ? 'animate-nb-shake' : ''}`}>
        <div
          className="text-5xl sm:text-6xl font-bold tracking-tight"
          style={{ color: inkHex }}
        >
          {dict.stroopColors[trial.wordKey]}
        </div>
      </div>

      <div className="w-full max-w-md grid grid-cols-2 gap-3">
        {STROOP_COLORS.map((c) => (
          <button
            key={c.key}
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              pickColor(c.key);
            }}
            className="min-h-[54px] px-4 rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] border border-[var(--border-subtle)] flex items-center justify-between text-base font-semibold text-[var(--text-primary)] active:scale-[0.98] transition-transform"
          >
            <span className="flex items-center gap-2.5">
              <span
                className="w-4 h-4 rounded-sm shrink-0"
                style={{ backgroundColor: c.hex }}
              />
              <span>{dict.stroopColors[c.key]}</span>
            </span>
            <span className="hidden sm:inline font-mono text-xs text-[var(--text-muted)]">
              {c.shortcut}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
