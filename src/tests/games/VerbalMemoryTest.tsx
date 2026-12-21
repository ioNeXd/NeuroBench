import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import { computeSignalDetection } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

export default function VerbalMemoryTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const bank = dict.verbalWords;
  const seenRef = useRef<Set<string>>(new Set());
  const poolRef = useRef<string[]>([...bank].sort(() => Math.random() - 0.5));
  const [word, setWord] = useState<string>(() => poolRef.current[0] ?? 'synapse');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [shake, setShake] = useState(false);

  const sdtRef = useRef({ hits: 0, misses: 0, falseAlarms: 0, correctRejections: 0 });
  const finishedRef = useRef(false);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      finishedRef.current = true;
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const pickNextWord = useCallback((currentWord: string) => {
    const seenArr = Array.from(seenRef.current).filter((w) => w !== currentWord);
    const shouldShowSeen = seenArr.length >= 2 && Math.random() < 0.48;
    if (shouldShowSeen) {
      return seenArr[Math.floor(Math.random() * seenArr.length)];
    }
    const unseen = poolRef.current.filter((w) => !seenRef.current.has(w) && w !== currentWord);
    if (unseen.length > 0) {
      return unseen[Math.floor(Math.random() * unseen.length)];
    }
    return seenArr[Math.floor(Math.random() * seenArr.length)] ?? currentWord;
  }, []);

  useEffect(() => {
    onLiveStat?.(dict.arena.score, `${score} · ${dict.arena.lives} ${lives}`);
  }, [dict.arena.lives, dict.arena.score, lives, onLiveStat, score]);

  const answer = useCallback(
    (choice: 'seen' | 'new') => {
      if (finishedRef.current) return;
      const actuallySeen = seenRef.current.has(word);
      const isCorrect = (choice === 'seen' && actuallySeen) || (choice === 'new' && !actuallySeen);

      if (actuallySeen && choice === 'seen') sdtRef.current.hits += 1;
      else if (actuallySeen && choice === 'new') sdtRef.current.misses += 1;
      else if (!actuallySeen && choice === 'seen') sdtRef.current.falseAlarms += 1;
      else sdtRef.current.correctRejections += 1;

      seenRef.current.add(word);

      if (isCorrect) {
        const nextScore = score + 1;
        setScore(nextScore);
        sensory.hit(nextScore);
        setWord(pickNextWord(word));
      } else {
        sensory.error();
        setShake(true);
        if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => setShake(false), 200);
        const nextLives = lives - 1;
        setLives(nextLives);
        if (nextLives <= 0) {
          finishedRef.current = true;
          const sdt = computeSignalDetection(
            sdtRef.current.hits,
            sdtRef.current.misses,
            sdtRef.current.falseAlarms,
            sdtRef.current.correctRejections,
          );
          onComplete({
            rawValue: score,
            secondaryMetrics: [
              { labelKey: 'dPrime', value: sdt.dPrime.toFixed(2) },
              { labelKey: 'totalWords', value: String(seenRef.current.size) },
              { labelKey: 'hits', value: String(score) },
            ],
          });
        } else {
          setWord(pickNextWord(word));
        }
      }
    },
    [lives, onComplete, pickNextWord, score, word],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        answer('seen');
      } else if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        answer('new');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answer]);

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-6 sm:p-10 select-none">
      <div className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">
        {dict.arena.lives}: {lives}/3 · {dict.arena.score}: {score}
      </div>

      <div className={`my-auto text-center ${shake ? 'animate-nb-shake' : 'animate-nb-pop'}`} key={word + score}>
        <div className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
          {word}
        </div>
      </div>

      <div className="w-full max-w-md grid grid-cols-2 gap-3">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            answer('seen');
          }}
          className="min-h-[56px] rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] font-semibold text-base active:scale-[0.98] transition-transform"
        >
          {dict.gameplay.seenWord} <span className="hidden sm:inline text-xs text-[var(--text-muted)] ml-1">(A)</span>
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            answer('new');
          }}
          className="min-h-[56px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] font-semibold text-base active:scale-[0.98] transition-transform"
        >
          {dict.gameplay.newWord} <span className="hidden sm:inline text-xs opacity-70 ml-1">(D)</span>
        </button>
      </div>
    </div>
  );
}
