import { useCallback, useEffect, useRef, useState } from 'react';
import { TouchKeypad } from '../../components/TouchKeypad';
import { sensory } from '../../core/audio';
import { generateNumericString } from '../../core/generators';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

type Phase = 'showing' | 'input' | 'feedback';

const INITIAL_LENGTH = 3;
const MAX_LIVES = 2;

export default function BackwardSpanTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [length, setLength] = useState(INITIAL_LENGTH);
  const [lives, setLives] = useState(MAX_LIVES);
  const [phase, setPhase] = useState<Phase>('showing');
  const [sequence, setSequence] = useState(() => generateNumericString(INITIAL_LENGTH));
  const [shownIndex, setShownIndex] = useState<number>(-1);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'ok' | 'err' | null>(null);

  const lengthRef = useRef(INITIAL_LENGTH);
  const livesRef = useRef(MAX_LIVES);
  const sequenceRef = useRef(sequence);
  const bestPassedRef = useRef(0);
  const hitsRef = useRef(0);
  const mistakesRef = useRef(0);
  const phaseRef = useRef<Phase>('showing');
  const finishedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  const startRound = useCallback(
    (len: number) => {
      clearTimers();
      const seq = generateNumericString(len);
      lengthRef.current = len;
      sequenceRef.current = seq;
      phaseRef.current = 'showing';
      setLength(len);
      setSequence(seq);
      setUserInput('');
      setFeedback(null);
      setShownIndex(-1);
      setPhase('showing');
      onLiveStat?.(dict.arena.level, `${len} ${dict.units.digits}`);

      // Flash each digit sequentially (700ms visible + 180ms gap)
      for (let i = 0; i < seq.length; i++) {
        scheduleTimeout(() => {
          if (finishedRef.current) return;
          setShownIndex(i);
          sensory.tone(440 + Number(seq[i]) * 38, 0.08, 0.09);
        }, 320 + i * 880);

        scheduleTimeout(() => {
          if (finishedRef.current) return;
          setShownIndex(-1);
        }, 320 + i * 880 + 700);
      }

      scheduleTimeout(() => {
        if (finishedRef.current) return;
        phaseRef.current = 'input';
        setPhase('input');
      }, 320 + seq.length * 880 + 120);
    },
    [clearTimers, dict.arena.level, dict.units.digits, onLiveStat, scheduleTimeout],
  );

  useEffect(() => {
    startRound(INITIAL_LENGTH);
    return () => clearTimers();
  }, [clearTimers, startRound]);

  const handleSubmit = useCallback(() => {
    if (finishedRef.current || phaseRef.current !== 'input') return;
    const expected = sequenceRef.current.split('').reverse().join('');
    const clean = userInput.trim();
    if (clean.length === 0) return;

    phaseRef.current = 'feedback';
    setPhase('feedback');

    if (clean === expected) {
      hitsRef.current += 1;
      bestPassedRef.current = Math.max(bestPassedRef.current, lengthRef.current);
      setFeedback('ok');
      sensory.success();
      scheduleTimeout(() => {
        startRound(lengthRef.current + 1);
      }, 650);
    } else {
      mistakesRef.current += 1;
      const remLives = livesRef.current - 1;
      livesRef.current = remLives;
      setLives(remLives);
      setFeedback('err');
      sensory.error();

      scheduleTimeout(() => {
        if (remLives <= 0) {
          if (finishedRef.current) return;
          finishedRef.current = true;
          onComplete({
            rawValue: bestPassedRef.current,
            secondaryMetrics: [
              { labelKey: 'highestLevel', value: `${bestPassedRef.current} ${dict.units.digits}` },
              { labelKey: 'hits', value: String(hitsRef.current) },
              { labelKey: 'mistakes', value: String(mistakesRef.current) },
            ],
          });
        } else {
          // WAIS-IV rule: second trial at the same span length
          startRound(lengthRef.current);
        }
      }, 950);
    }
  }, [dict.units.digits, onComplete, scheduleTimeout, startRound, userInput]);

  const appendDigit = useCallback((d: string) => {
    if (phaseRef.current !== 'input') return;
    setUserInput((prev) => (prev.length < 16 ? prev + d : prev));
  }, []);

  const backspace = useCallback(() => {
    if (phaseRef.current !== 'input') return;
    setUserInput((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'input') return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        sensory.click();
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        sensory.click();
        backspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, backspace, handleSubmit]);

  const expectedReverse = sequence.split('').reverse().join('');

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center gap-5 select-none py-2">
      {/* Status Strip */}
      <div className="w-full flex items-center justify-between text-xs font-mono text-[var(--text-secondary)]">
        <span className="tabular-nums">
          {dict.arena.level}: {length} {dict.units.digits}
        </span>
        <div className="flex items-center gap-1.5" aria-label={`${dict.arena.lives}: ${lives}`}>
          {Array.from({ length: MAX_LIVES }).map((_, i) => (
            <span
              key={i}
              className={`w-2.5 h-2.5 rounded-full ${
                i < lives ? 'bg-rose-500' : 'bg-[var(--border-strong)]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Stimulus / Input Display Stage */}
      <div
        className={`w-full min-h-[140px] rounded-2xl bg-[var(--surface-1)] border-2 flex flex-col items-center justify-center p-5 text-center transition-colors ${
          feedback === 'ok'
            ? 'border-emerald-500'
            : feedback === 'err'
              ? 'border-rose-500'
              : 'border-[var(--border-subtle)]'
        }`}
      >
        {phase === 'showing' && (
          <>
            <p className="text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2">
              {dict.gameplay.backwardWatch}
            </p>
            <div className="h-16 flex items-center justify-center">
              {shownIndex >= 0 ? (
                <span className="font-mono text-6xl font-bold text-[var(--accent-primary)] tabular-nums">
                  {sequence[shownIndex]}
                </span>
              ) : (
                <span className="font-mono text-3xl text-[var(--text-muted)]">·</span>
              )}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              {sequence.split('').map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 w-4 rounded-full ${
                    idx === shownIndex
                      ? 'bg-[var(--accent-primary)]'
                      : idx < shownIndex
                        ? 'bg-[var(--border-strong)]'
                        : 'bg-[var(--surface-2)]'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {phase === 'input' && (
          <>
            <p className="text-xs uppercase tracking-wider text-[var(--accent-primary)] font-semibold mb-2">
              {dict.gameplay.backwardTypeReverse}
            </p>
            <div className="min-h-[48px] flex items-center justify-center font-mono text-3xl sm:text-4xl font-bold tracking-[0.22em] text-[var(--text-primary)] tabular-nums">
              {userInput || <span className="text-[var(--text-muted)] opacity-50">{'•'.repeat(length)}</span>}
            </div>
          </>
        )}

        {phase === 'feedback' && (
          <div className="space-y-1.5">
            <div
              className={`text-sm font-semibold ${
                feedback === 'ok' ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {feedback === 'ok' ? dict.gameplay.hit : dict.gameplay.wrong}
            </div>
            <div className="font-mono text-sm text-[var(--text-secondary)] tabular-nums">
              {sequence} → <span className="text-[var(--text-primary)] font-bold">{expectedReverse}</span>
            </div>
          </div>
        )}
      </div>

      {/* Built-in Touch Keypad + Physical Keyboard support */}
      <TouchKeypad
        onDigit={appendDigit}
        onBackspace={backspace}
        onSubmit={handleSubmit}
        submitLabel={dict.arena.submit}
        disabled={phase !== 'input'}
      />
    </div>
  );
}
