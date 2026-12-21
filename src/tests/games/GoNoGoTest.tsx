import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import { computeRobustRtStats, computeSignalDetection } from '../../core/psychometrics';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const DURATION_SEC = 30;

export default function GoNoGoTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [timeLeft, setTimeLeft] = useState(DURATION_SEC);
  const [stimulus, setStimulus] = useState<'blank' | 'go' | 'nogo'>('blank');
  const [feedback, setFeedback] = useState<'none' | 'hit' | 'wrong'>('none');
  const [hits, setHits] = useState(0);
  const [falseAlarms, setFalseAlarms] = useState(0);

  const hitsRef = useRef(0);
  const falseAlarmsRef = useRef(0);
  const goShownRef = useRef(0);
  const noGoShownRef = useRef(0);
  const reactedRef = useRef(false);
  const stimStartRef = useRef(0);
  const rtListRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const stimTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const scheduleNext = useCallback(() => {
    if (finishedRef.current) return;
    setStimulus('blank');
    const blankDelay = 380 + Math.random() * 480;
    stimTimerRef.current = window.setTimeout(() => {
      if (finishedRef.current) return;
      const isGo = Math.random() < 0.7;
      reactedRef.current = false;
      stimStartRef.current = performance.now();
      if (isGo) goShownRef.current += 1;
      else noGoShownRef.current += 1;
      setStimulus(isGo ? 'go' : 'nogo');

      // Auto-advance if user doesn't react within 950ms
      stimTimerRef.current = window.setTimeout(() => {
        if (!finishedRef.current) {
          scheduleNext();
        }
      }, 950);
    }, blankDelay);
  }, []);

  useEffect(() => {
    scheduleNext();
    const startMs = performance.now();
    const tick = window.setInterval(() => {
      const elapsed = (performance.now() - startMs) / 1000;
      const rem = Math.max(0, DURATION_SEC - elapsed);
      setTimeLeft(Math.ceil(rem));
      if (rem <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        window.clearInterval(tick);
        if (stimTimerRef.current) window.clearTimeout(stimTimerRef.current);
        if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
        const rtStats = computeRobustRtStats(rtListRef.current);
        const misses = Math.max(0, goShownRef.current - hitsRef.current);
        const correctRejections = Math.max(0, noGoShownRef.current - falseAlarmsRef.current);
        const sdt = computeSignalDetection(
          hitsRef.current,
          misses,
          falseAlarmsRef.current,
          correctRejections,
        );
        const netScore = Math.max(0, hitsRef.current - falseAlarmsRef.current * 2);
        onComplete({
          rawValue: netScore,
          secondaryMetrics: [
            { labelKey: 'dPrime', value: sdt.dPrime.toFixed(2) },
            { labelKey: 'falseAlarms', value: String(falseAlarmsRef.current) },
            { labelKey: 'avgDecision', value: rtStats.medianMs > 0 ? `${rtStats.medianMs} ms` : '--' },
          ],
        });
      }
    }, 100);

    return () => {
      finishedRef.current = true;
      window.clearInterval(tick);
      if (stimTimerRef.current) window.clearTimeout(stimTimerRef.current);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, [onComplete, scheduleNext]);

  useEffect(() => {
    onLiveStat?.(dict.arena.timeLeft, `${timeLeft}s`);
  }, [dict.arena.timeLeft, onLiveStat, timeLeft]);

  const handleTap = useCallback(() => {
    if (finishedRef.current || reactedRef.current) return;
    if (stimulus === 'go') {
      reactedRef.current = true;
      const rt = Math.round(performance.now() - stimStartRef.current);
      rtListRef.current.push(rt);
      hitsRef.current += 1;
      setHits(hitsRef.current);
      setFeedback('hit');
      sensory.hit(hitsRef.current);
      if (stimTimerRef.current) window.clearTimeout(stimTimerRef.current);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => setFeedback('none'), 140);
      scheduleNext();
    } else if (stimulus === 'nogo') {
      reactedRef.current = true;
      falseAlarmsRef.current += 1;
      setFalseAlarms(falseAlarmsRef.current);
      setFeedback('wrong');
      sensory.error();
      if (stimTimerRef.current) window.clearTimeout(stimTimerRef.current);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => setFeedback('none'), 220);
      scheduleNext();
    }
  }, [scheduleNext, stimulus]);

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
      className="flex-1 w-full flex flex-col items-center justify-center p-6 select-none touch-manipulation relative text-[var(--text-primary)]"
    >
      <div className="absolute top-4 inset-x-6 flex items-center justify-between text-xs font-mono text-[var(--text-secondary)] tabular-nums">
        <span>
          {dict.metrics.hits}: <strong className="text-[var(--state-success)]">{hits}</strong>
        </span>
        <span>
          {dict.metrics.falseAlarms}: <strong className="text-[var(--state-error)]">{falseAlarms}</strong>
        </span>
      </div>

      <div className="h-52 flex items-center justify-center">
        {stimulus === 'blank' && (
          <div className="w-16 h-16 rounded-full border border-dashed border-[var(--border-strong)]" />
        )}

        {stimulus === 'go' && (
          <div className="flex flex-col items-center gap-3 animate-nb-pop">
            <div className="w-36 h-36 rounded-full bg-[#10B981] flex items-center justify-center text-[#07090E] font-bold text-xl">
              GO
            </div>
            <span className="text-sm font-semibold text-[var(--state-success)]">
              {dict.gameplay.goSignal}
            </span>
          </div>
        )}

        {stimulus === 'nogo' && (
          <div className={`flex flex-col items-center gap-3 ${feedback === 'wrong' ? 'animate-nb-shake' : 'animate-nb-pop'}`}>
            <div className="w-32 h-32 rotate-45 rounded-xl bg-[#F43F5E] flex items-center justify-center">
              <span className="-rotate-45 text-white font-bold text-xl">STOP</span>
            </div>
            <span className="text-sm font-semibold text-[var(--state-error)] mt-2">
              {dict.gameplay.noGoSignal}
            </span>
          </div>
        )}
      </div>

      <p className="text-xs text-[var(--text-muted)] mt-6">{dict.gameplay.doNotTap}</p>
    </button>
  );
}
