import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const TOTAL_TARGETS = 25;

interface TargetPos {
  id: number;
  xPct: number;
  yPct: number;
}

interface Ripple {
  id: number;
  xPct: number;
  yPct: number;
}

function randomPos(id: number): TargetPos {
  return {
    id,
    xPct: 12 + Math.random() * 76,
    yPct: 14 + Math.random() * 72,
  };
}

export default function AimTrainerTest({
  deviceProfile,
  onComplete,
  onLiveStat,
}: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [remaining, setRemaining] = useState(TOTAL_TARGETS);
  const [target, setTarget] = useState<TargetPos>(() => randomPos(1));
  const [ripple, setRipple] = useState<Ripple | null>(null);

  const startedAtRef = useRef<number | null>(null);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const finishedRef = useRef(false);

  const targetSize = deviceProfile === 'mobile' ? 60 : 52;

  useEffect(() => {
    onLiveStat?.(dict.arena.round, `${TOTAL_TARGETS - remaining}/${TOTAL_TARGETS}`);
  }, [dict.arena.round, onLiveStat, remaining]);

  const handleMiss = useCallback(() => {
    if (finishedRef.current || startedAtRef.current === null) return;
    missesRef.current += 1;
    sensory.error();
  }, []);

  const handleHit = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      e.preventDefault();
      if (finishedRef.current) return;
      const now = performance.now();
      if (startedAtRef.current === null) {
        startedAtRef.current = now;
      }
      hitsRef.current += 1;
      sensory.hit(hitsRef.current);
      setRipple({ id: target.id, xPct: target.xPct, yPct: target.yPct });

      if (hitsRef.current >= TOTAL_TARGETS) {
        finishedRef.current = true;
        const totalMs = Math.max(1000, now - startedAtRef.current);
        const avgMs = Math.round(totalMs / TOTAL_TARGETS);
        const totalClicks = hitsRef.current + missesRef.current;
        const accuracy = Math.round((hitsRef.current / Math.max(1, totalClicks)) * 100);
        onComplete({
          rawValue: avgMs,
          secondaryMetrics: [
            { labelKey: 'accuracy', value: `${accuracy}%` },
            { labelKey: 'misses', value: String(missesRef.current) },
          ],
        });
      } else {
        setRemaining(TOTAL_TARGETS - hitsRef.current);
        setTarget(randomPos(hitsRef.current + 1));
      }
    },
    [onComplete, target],
  );

  return (
    <div
      onPointerDown={handleMiss}
      className="flex-1 w-full relative overflow-hidden select-none touch-none cursor-crosshair bg-[var(--bg-subtle)]"
    >
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[var(--border-strong)]" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-[var(--border-strong)]" />
      </div>

      {ripple && (
        <div
          key={`rip-${ripple.id}`}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--accent-primary)] animate-nb-ripple"
          style={{
            left: `${ripple.xPct}%`,
            top: `${ripple.yPct}%`,
            width: targetSize,
            height: targetSize,
          }}
        />
      )}

      <button
        key={target.id}
        type="button"
        aria-label="Target"
        onPointerDown={handleHit}
        style={{
          left: `${target.xPct}%`,
          top: `${target.yPct}%`,
          width: targetSize,
          height: targetSize,
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-soft)] border-2 border-[var(--accent-primary)] flex items-center justify-center animate-nb-pop active:scale-90 transition-transform"
      >
        <span className="w-4 h-4 rounded-full bg-[var(--accent-primary)]" />
      </button>
    </div>
  );
}
