import { useEffect, useMemo, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const DURATION_SEC = 30;

export default function TypingSpeedTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const promptText = useMemo(() => {
    const shuffled = [...dict.typingSentences].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 5).join(' ');
  }, [dict.typingSentences]);

  const [typed, setTyped] = useState('');
  const [timeLeft, setTimeLeft] = useState(DURATION_SEC);
  const [started, setStarted] = useState(false);

  const startRef = useRef<number | null>(null);
  const typedRef = useRef('');
  const finishedRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const finishTest = (finalTyped: string, elapsedSec: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const mins = Math.max(elapsedSec / 60, 0.05);
    let correctChars = 0;
    for (let i = 0; i < finalTyped.length; i++) {
      if (finalTyped[i] === promptText[i]) correctChars++;
    }
    const accuracy =
      finalTyped.length > 0 ? Math.round((correctChars / finalTyped.length) * 100) : 0;
    const netWpm = Math.max(0, Math.round(correctChars / 5 / mins));
    const rawWpm = Math.max(0, Math.round(finalTyped.length / 5 / mins));

    onComplete({
      rawValue: netWpm,
      secondaryMetrics: [
        { labelKey: 'accuracy', value: `${accuracy}%` },
        { labelKey: 'rawWpm', value: `${rawWpm} WPM` },
        { labelKey: 'characters', value: String(finalTyped.length) },
      ],
    });
  };

  useEffect(() => {
    if (!started) {
      onLiveStat?.(dict.arena.timeLeft, `${DURATION_SEC}s`);
      return;
    }
    const tick = window.setInterval(() => {
      if (!startRef.current || finishedRef.current) return;
      const elapsedSec = (performance.now() - startRef.current) / 1000;
      const rem = Math.max(0, DURATION_SEC - elapsedSec);
      setTimeLeft(Math.ceil(rem));

      const current = typedRef.current;
      let correct = 0;
      for (let i = 0; i < current.length; i++) {
        if (current[i] === promptText[i]) correct++;
      }
      const liveWpm = Math.round(correct / 5 / Math.max(elapsedSec / 60, 0.05));
      onLiveStat?.(dict.arena.timeLeft, `${Math.ceil(rem)}s · ${liveWpm} WPM`);

      if (rem <= 0) {
        window.clearInterval(tick);
        finishTest(current, DURATION_SEC);
      }
    }, 120);

    return () => window.clearInterval(tick);
  }, [dict.arena.timeLeft, onLiveStat, promptText, started]);

  const handleChange = (val: string) => {
    if (finishedRef.current) return;
    if (!started && val.length > 0) {
      startRef.current = performance.now();
      setStarted(true);
    }
    if (val.length > typed.length) {
      const idx = val.length - 1;
      if (val[idx] === promptText[idx]) {
        sensory.click();
      } else {
        sensory.error();
      }
    }
    typedRef.current = val;
    setTyped(val);

    if (val.length >= promptText.length && startRef.current) {
      const elapsedSec = Math.max(1, (performance.now() - startRef.current) / 1000);
      finishTest(val, elapsedSec);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-5 sm:p-8 gap-5">
      <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] tabular-nums">
        <span>{dict.arena.timeLeft}: {timeLeft}s</span>
        <span>{typed.length} / {promptText.length}</span>
      </div>

      {/* Rendered character-by-character text viewport */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="p-5 rounded-xl bg-[#111622] border border-[#1E293B] font-mono text-base sm:text-lg leading-relaxed tracking-wide select-none cursor-text max-h-[240px] overflow-y-auto"
      >
        {promptText.split('').map((ch, idx) => {
          let cls = 'text-[#64748B]';
          if (idx < typed.length) {
            cls =
              typed[idx] === ch
                ? 'text-[#F1F5F9]'
                : 'text-[#F43F5E] bg-[#F43F5E]/20 rounded-[2px]';
          } else if (idx === typed.length) {
            cls = 'text-[#22D3EE] underline decoration-[#06B6D4] decoration-2 underline-offset-4';
          }
          return (
            <span key={idx} className={cls}>
              {ch}
            </span>
          );
        })}
      </div>

      {/* Dedicated input disabled for autocorrect/autocapitalize so mobile typing is fair */}
      <textarea
        ref={inputRef}
        value={typed}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={dict.gameplay.startTypingHere}
        rows={3}
        autoCorrect="off"
        autoCapitalize="off"
        autoComplete="off"
        spellCheck={false}
        className="w-full p-4 rounded-xl bg-[#07090E] border border-[#334155] focus:border-[#06B6D4] text-sm sm:text-base font-mono text-[#F1F5F9] placeholder:text-[#64748B] resize-none"
      />
    </div>
  );
}
