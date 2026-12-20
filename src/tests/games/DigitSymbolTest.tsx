import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const DURATION_MS = 45000;

function SymbolGlyph({ index, size = 24 }: { index: number; size?: number }) {
  const stroke = 'currentColor';
  switch (index) {
    case 0: // Horizontal bar with center dot
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <line x1="4" y1="12" x2="20" y2="12" />
          <circle cx="12" cy="7" r="2" fill={stroke} stroke="none" />
        </svg>
      );
    case 1: // Inverted T
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <line x1="4" y1="18" x2="20" y2="18" />
          <line x1="12" y1="5" x2="12" y2="18" />
        </svg>
      );
    case 2: // Open bracket U
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6" />
        </svg>
      );
    case 3: // L angle
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="7,5 7,19 19,19" />
        </svg>
      );
    case 4: // Plus cross
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      );
    case 5: // Empty diamond
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12,4 20,12 12,20 4,12" />
        </svg>
      );
    case 6: // Double chevron >
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="6,6 13,12 6,18" />
          <polyline points="12,6 19,12 12,18" />
        </svg>
      );
    case 7: // X cross
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <line x1="6" y1="6" x2="18" y2="18" />
          <line x1="18" y1="6" x2="6" y2="18" />
        </svg>
      );
    default: // Concentric circle
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="2.2" fill={stroke} stroke="none" />
        </svg>
      );
  }
}

function makeShuffledCipher(): number[] {
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomDigit(exclude?: number): number {
  let d = Math.floor(Math.random() * 9) + 1;
  while (d === exclude) {
    d = Math.floor(Math.random() * 9) + 1;
  }
  return d;
}

export default function DigitSymbolTest({ deviceProfile, onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  // cipher[digit - 1] = glyph index 0..8
  const cipher = useMemo(() => makeShuffledCipher(), []);
  const [queue, setQueue] = useState<number[]>(() => {
    const first = randomDigit();
    const second = randomDigit(first);
    const third = randomDigit(second);
    return [first, second, third];
  });
  const [timeLeftMs, setTimeLeftMs] = useState(DURATION_MS);
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'err'>('idle');

  const statsRef = useRef({
    hits: 0,
    misses: 0,
    combo: 0,
    finished: false,
    startedAt: performance.now(),
  });

  const finishRun = useCallback(() => {
    const s = statsRef.current;
    if (s.finished) return;
    s.finished = true;

    const total = s.hits + s.misses;
    const accuracy = total > 0 ? Math.round((s.hits / total) * 100) : 0;
    const avgMs = s.hits > 0 ? Math.round(DURATION_MS / s.hits) : 0;
    const net = Math.max(0, Math.round(s.hits - s.misses * 0.5));

    onComplete({
      rawValue: net,
      secondaryMetrics: [
        { labelKey: 'hits', value: String(s.hits) },
        { labelKey: 'accuracy', value: `${accuracy}%` },
        { labelKey: 'avgDecision', value: avgMs > 0 ? `${avgMs} ms` : '--' },
      ],
    });
  }, [onComplete]);

  useEffect(() => {
    statsRef.current.startedAt = performance.now();
    const timer = window.setInterval(() => {
      const rem = Math.max(0, DURATION_MS - (performance.now() - statsRef.current.startedAt));
      setTimeLeftMs(rem);
      onLiveStat?.(dict.arena.timeLeft, `${(rem / 1000).toFixed(1)}s · ${statsRef.current.hits}`);
      if (rem <= 0) {
        window.clearInterval(timer);
        finishRun();
      }
    }, 80);
    return () => window.clearInterval(timer);
  }, [dict.arena.timeLeft, finishRun, onLiveStat]);

  const handleDigit = useCallback((digit: number) => {
    const s = statsRef.current;
    if (s.finished) return;

    setQueue((prev) => {
      const expected = prev[0];
      if (digit === expected) {
        s.hits += 1;
        s.combo += 1;
        sensory.hit(s.combo);
        setFeedback('ok');
        window.setTimeout(() => setFeedback('idle'), 110);
        return [prev[1], prev[2], randomDigit(prev[2])];
      } else {
        s.misses += 1;
        s.combo = 0;
        sensory.error();
        setFeedback('err');
        window.setTimeout(() => setFeedback('idle'), 150);
        return prev;
      }
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleDigit(Number(e.key));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit]);

  const progressPct = Math.max(0, Math.min(100, (timeLeftMs / DURATION_MS) * 100));

  return (
    <div className="flex-1 flex flex-col justify-between p-4 sm:p-6 select-none nb-instrument-grid">
      {/* Cipher Legend Key (WAIS DSST Reference Bar) */}
      <div className="w-full max-w-3xl mx-auto">
        <div className="h-1.5 w-full rounded-full bg-[#161D2C] overflow-hidden mb-3">
          <div
            className="h-full bg-[#06B6D4] transition-[width] duration-75"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-9 border border-[#1D273B] rounded-lg overflow-hidden bg-[#0F141F]">
          {cipher.map((glyphIdx, i) => (
            <div
              key={i}
              className="flex flex-col items-center border-r last:border-r-0 border-[#1D273B]"
            >
              <div className="w-full py-1.5 text-center text-xs font-mono font-bold text-[#94A3B8] bg-[#161D2C]/70 border-b border-[#1D273B] tabular-nums">
                {i + 1}
              </div>
              <div className="py-2 text-[#E6EDF5] flex items-center justify-center">
                <SymbolGlyph index={glyphIdx} size={deviceProfile === 'mobile' ? 18 : 22} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Target Symbol + Lookahead Queue */}
      <div className="flex items-center justify-center gap-4 sm:gap-6 my-5">
        <div
          className={`w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-[#0F141F] border-2 flex flex-col items-center justify-center text-[#22D3EE] transition-colors ${
            feedback === 'ok'
              ? 'border-[#10B981]'
              : feedback === 'err'
                ? 'border-[#F43F5E] animate-nb-shake'
                : 'border-[#06B6D4]'
          }`}
        >
          <SymbolGlyph index={cipher[queue[0] - 1]} size={46} />
        </div>

        <div className="flex items-center gap-2.5 opacity-45" aria-hidden="true">
          <div className="w-14 h-14 rounded-lg bg-[#0F141F] border border-[#1D273B] flex items-center justify-center text-[#94A3B8]">
            <SymbolGlyph index={cipher[queue[1] - 1]} size={24} />
          </div>
          <div className="w-12 h-12 rounded-lg bg-[#0F141F] border border-[#1D273B] flex items-center justify-center text-[#64748B]">
            <SymbolGlyph index={cipher[queue[2] - 1]} size={20} />
          </div>
        </div>
      </div>

      {/* Keypad: 3x3 tactile on mobile, 9-wide single strip on tablet/desktop */}
      <div
        className={
          deviceProfile === 'mobile'
            ? 'w-full max-w-xs mx-auto grid grid-cols-3 gap-2'
            : 'w-full max-w-2xl mx-auto grid grid-cols-9 gap-2'
        }
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <button
            key={d}
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              handleDigit(d);
            }}
            className="min-h-[52px] rounded-lg bg-[#0F141F] hover:bg-[#161D2C] active:bg-[#06B6D4] active:text-[#080B12] border border-[#2E3D59] hover:border-[#06B6D4] text-[#E6EDF5] font-mono font-bold text-lg tabular-nums transition-colors"
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}
