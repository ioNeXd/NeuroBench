import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const GUIDE_BEATS = 4;
const SILENT_BEATS = 8;
const BEAT_INTERVAL_MS = 625; // 96 BPM

export default function InternalRhythmTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [phase, setPhase] = useState<'listen' | 'tap'>('listen');
  const [guideStep, setGuideStep] = useState(0);
  const [tapStep, setTapStep] = useState(0);
  const [pulse, setPulse] = useState(false);
  const [lastDelta, setLastDelta] = useState<number | null>(null);

  const firstBeatTimeRef = useRef<number>(0);
  const errorsRef = useRef<number[]>([]);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  useEffect(() => {
    const start = performance.now() + 300;
    firstBeatTimeRef.current = start;

    for (let i = 0; i < GUIDE_BEATS; i++) {
      const t = window.setTimeout(() => {
        setGuideStep(i + 1);
        setPulse(true);
        sensory.metronome(i === 0);
        const off = window.setTimeout(() => setPulse(false), 120);
        timersRef.current.push(off);
      }, 300 + i * BEAT_INTERVAL_MS);
      timersRef.current.push(t);
    }

    const switchTimer = window.setTimeout(() => {
      setPhase('tap');
    }, 300 + (GUIDE_BEATS - 1) * BEAT_INTERVAL_MS + BEAT_INTERVAL_MS * 0.45);
    timersRef.current.push(switchTimer);

    return () => {
      finishedRef.current = true;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    onLiveStat?.(
      dict.arena.round,
      phase === 'listen' ? `${guideStep}/${GUIDE_BEATS}` : `${tapStep}/${SILENT_BEATS}`,
    );
  }, [dict.arena.round, guideStep, onLiveStat, phase, tapStep]);

  const handleTap = useCallback(() => {
    if (phase !== 'tap' || finishedRef.current) return;
    const idx = errorsRef.current.length;
    if (idx >= SILENT_BEATS) return;

    const expectedTime = firstBeatTimeRef.current + (GUIDE_BEATS + idx) * BEAT_INTERVAL_MS;
    const signedDiff = Math.round(performance.now() - expectedTime);
    const absErr = Math.min(450, Math.abs(signedDiff));
    errorsRef.current.push(absErr);
    setLastDelta(signedDiff);
    setTapStep(idx + 1);
    setPulse(true);
    sensory.hit(idx);
    const off = window.setTimeout(() => setPulse(false), 110);
    timersRef.current.push(off);

    if (errorsRef.current.length >= SILENT_BEATS) {
      finishedRef.current = true;
      const meanErr = Math.round(
        errorsRef.current.reduce((s, n) => s + n, 0) / errorsRef.current.length,
      );
      const consistency = Math.max(0, Math.round(100 - (meanErr / 200) * 100));
      onComplete({
        rawValue: meanErr,
        secondaryMetrics: [
          { labelKey: 'avgDeviation', value: `${meanErr} ms` },
          { labelKey: 'consistency', value: `${consistency}%` },
        ],
      });
    }
  }, [onComplete, phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTap]);

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        handleTap();
      }}
      className="flex-1 w-full flex flex-col items-center justify-center p-8 text-center select-none touch-manipulation text-[var(--text-primary)]"
    >
      <div
        className={`w-36 h-36 rounded-full border-2 flex items-center justify-center transition-transform duration-100 mb-6 ${
          pulse
            ? 'scale-110 border-[var(--accent-primary)] bg-[var(--accent-soft)]'
            : 'scale-100 border-[var(--border-subtle)] bg-[var(--surface-1)]'
        }`}
      >
        <span className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
          {phase === 'listen' ? `${guideStep}/${GUIDE_BEATS}` : `${tapStep}/${SILENT_BEATS}`}
        </span>
      </div>

      <div className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-2">
        {phase === 'listen'
          ? dict.gameplay.listenBeat.replace('{step}', String(guideStep))
          : dict.gameplay.keepRhythm.replace('{step}', String(tapStep))}
      </div>

      <div className="h-6 text-sm font-mono tabular-nums text-[var(--text-secondary)]">
        {phase === 'tap' && lastDelta !== null && (
          <span>
            {lastDelta >= 0 ? `+${lastDelta}` : lastDelta} ms
          </span>
        )}
      </div>
    </button>
  );
}
