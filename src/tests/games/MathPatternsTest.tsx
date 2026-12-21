import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import {
  generateMathPatternQuestion,
  type MathPatternQuestion,
} from '../../core/generators';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const DURATION_SEC = 45;

export default function MathPatternsTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [question, setQuestion] = useState<MathPatternQuestion>(() =>
    generateMathPatternQuestion(1),
  );
  const [timeLeft, setTimeLeft] = useState(DURATION_SEC);
  const [score, setScore] = useState(0);
  const [shake, setShake] = useState(false);

  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const streakRef = useRef(0);
  const bestStreakRef = useRef(0);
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
        const accuracy = Math.round((hitsRef.current / Math.max(1, total)) * 100);
        const net = Math.max(0, hitsRef.current - missesRef.current);
        onComplete({
          rawValue: net,
          secondaryMetrics: [
            { labelKey: 'accuracy', value: `${accuracy}%` },
            { labelKey: 'streak', value: String(bestStreakRef.current) },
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

  const choose = useCallback(
    (option: number) => {
      if (finishedRef.current) return;
      if (option === question.answer) {
        hitsRef.current += 1;
        streakRef.current += 1;
        bestStreakRef.current = Math.max(bestStreakRef.current, streakRef.current);
        sensory.hit(streakRef.current);
      } else {
        missesRef.current += 1;
        streakRef.current = 0;
        sensory.error();
        setShake(true);
        if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => setShake(false), 180);
      }
      setScore(Math.max(0, hitsRef.current - missesRef.current));
      const difficulty = 1 + Math.floor(hitsRef.current / 4);
      setQuestion(generateMathPatternQuestion(difficulty));
    },
    [question.answer],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx >= 0 && question.options[idx] !== undefined) {
        e.preventDefault();
        choose(question.options[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choose, question.options]);

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-6 sm:p-8 select-none">
      <div className="text-sm text-[var(--text-secondary)]">{dict.gameplay.nextInSequence}</div>

      <div className={`my-auto text-center ${shake ? 'animate-nb-shake' : 'animate-nb-pop'}`} key={question.prompt + score}>
        <div className="text-3xl sm:text-5xl font-mono font-bold text-[var(--text-primary)] tabular-nums">
          {question.prompt}
        </div>
      </div>

      <div className="w-full max-w-md grid grid-cols-2 gap-3">
        {question.options.map((opt, idx) => (
          <button
            key={`${idx}-${opt}`}
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              choose(opt);
            }}
            className="min-h-[56px] px-4 rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] border border-[var(--border-subtle)] flex items-center justify-between font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums active:scale-[0.98] transition-transform"
          >
            <span>{opt}</span>
            <span className="hidden sm:inline text-xs font-normal text-[var(--text-muted)]">{idx + 1}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
