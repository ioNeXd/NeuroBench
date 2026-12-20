import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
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

  const pickNextWord = useCallback(
    (currentWord: string) => {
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
    },
    [],
  );

  useEffect(() => {
    onLiveStat?.(dict.arena.score, `${score} · ${dict.arena.lives} ${lives}`);
  }, [dict.arena.lives, dict.arena.score, lives, onLiveStat, score]);

  const answer = useCallback(
    (choice: 'seen' | 'new') => {
      const actuallySeen = seenRef.current.has(word);
      const isCorrect = (choice === 'seen' && actuallySeen) || (choice === 'new' && !actuallySeen);
      seenRef.current.add(word);

      if (isCorrect) {
        const nextScore = score + 1;
        setScore(nextScore);
        sensory.hit(nextScore);
        setWord(pickNextWord(word));
      } else {
        sensory.error();
        setShake(true);
        window.setTimeout(() => setShake(false), 200);
        const nextLives = lives - 1;
        setLives(nextLives);
        if (nextLives <= 0) {
          onComplete({
            rawValue: score,
            secondaryMetrics: [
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
      <div className="text-xs font-mono text-[#94A3B8] tabular-nums">
        {dict.arena.lives}: {lives}/3 · {dict.arena.score}: {score}
      </div>

      <div className={`my-auto text-center ${shake ? 'animate-nb-shake' : 'animate-nb-pop'}`} key={word + score}>
        <div className="text-4xl sm:text-5xl font-bold tracking-tight text-[#F1F5F9]">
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
          className="min-h-[56px] rounded-xl bg-[#171E2E] hover:bg-[#1E293B] border border-[#334155] text-[#F1F5F9] font-semibold text-base active:scale-[0.98] transition-transform"
        >
          {dict.gameplay.seenWord} <span className="hidden sm:inline text-xs text-[#64748B] ml-1">(A)</span>
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            answer('new');
          }}
          className="min-h-[56px] rounded-xl bg-[#06B6D4] hover:bg-[#22D3EE] text-[#07090E] font-semibold text-base active:scale-[0.98] transition-transform"
        >
          {dict.gameplay.newWord} <span className="hidden sm:inline text-xs opacity-70 ml-1">(D)</span>
        </button>
      </div>
    </div>
  );
}
