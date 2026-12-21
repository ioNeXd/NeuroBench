import { useCallback, useEffect, useRef, useState } from 'react';
import { TouchKeypad } from '../../components/TouchKeypad';
import { sensory } from '../../core/audio';
import { generateNumericString } from '../../core/generators';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

export default function NumberMemoryTest({
  deviceProfile,
  onComplete,
  onLiveStat,
}: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [digits, setDigits] = useState(3);
  const [target, setTarget] = useState(() => generateNumericString(3));
  const [phase, setPhase] = useState<'show' | 'input'>('show');
  const [progress, setProgress] = useState(100);
  const [inputValue, setInputValue] = useState('');
  const rafRef = useRef<number>(0);
  const finishedRef = useRef(false);

  const beginShow = useCallback((numDigits: number) => {
    window.cancelAnimationFrame(rafRef.current);
    const nextNum = generateNumericString(numDigits);
    setTarget(nextNum);
    setInputValue('');
    setPhase('show');
    setProgress(100);

    const duration = 1200 + numDigits * 480;
    const start = performance.now();

    const step = (now: number) => {
      if (finishedRef.current) return;
      const rem = Math.max(0, 1 - (now - start) / duration);
      setProgress(rem * 100);
      if (rem <= 0) {
        setPhase('input');
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    beginShow(3);
    return () => {
      finishedRef.current = true;
      window.cancelAnimationFrame(rafRef.current);
    };
  }, [beginShow]);

  useEffect(() => {
    onLiveStat?.(dict.units.digits, String(digits));
  }, [dict.units.digits, digits, onLiveStat]);

  const handleSubmit = useCallback(() => {
    if (finishedRef.current || phase !== 'input' || inputValue.length === 0) return;
    if (inputValue.trim() === target) {
      sensory.levelUp();
      const next = digits + 1;
      setDigits(next);
      beginShow(next);
    } else {
      finishedRef.current = true;
      sensory.error();
      const passed = Math.max(0, digits - 1);
      onComplete({
        rawValue: passed,
        secondaryMetrics: [
          { labelKey: 'highestLevel', value: `${passed} ${dict.units.digits}` },
        ],
      });
    }
  }, [beginShow, dict.units.digits, digits, inputValue, onComplete, phase, target]);

  useEffect(() => {
    if (phase !== 'input') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setInputValue((prev) => prev + e.key);
        sensory.click();
      } else if (e.key === 'Backspace') {
        setInputValue((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSubmit, phase]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-6">
      {phase === 'show' ? (
        <div className="w-full max-w-md flex flex-col items-center gap-4 animate-nb-pop">
          <div className="text-sm text-[var(--text-secondary)]">{dict.gameplay.memorizeNumber}</div>
          <div className="text-4xl sm:text-5xl font-mono font-bold tracking-[0.14em] text-[var(--text-primary)] tabular-nums break-all">
            {target}
          </div>
          <div className="w-full max-w-xs h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent-primary)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="w-full max-w-md flex flex-col items-center gap-5 animate-nb-pop">
          <div className="text-sm text-[var(--text-secondary)]">{dict.gameplay.typeNumber}</div>
          <div className="w-full max-w-xs min-h-[56px] px-4 py-3 rounded-xl bg-[var(--surface-1)] border border-[var(--border-strong)] text-3xl font-mono font-bold tracking-[0.12em] text-[var(--accent-primary)] tabular-nums flex items-center justify-center">
            {inputValue || <span className="text-[var(--text-muted)]">---</span>}
          </div>

          {deviceProfile === 'mobile' ? (
            <TouchKeypad
              onDigit={(d) => setInputValue((prev) => prev + d)}
              onBackspace={() => setInputValue((prev) => prev.slice(0, -1))}
              onSubmit={handleSubmit}
              submitLabel={dict.arena.submit}
            />
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="min-h-[46px] px-8 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] font-semibold text-sm transition-colors"
            >
              {dict.arena.submit} (Enter)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
