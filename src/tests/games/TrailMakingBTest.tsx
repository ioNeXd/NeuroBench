import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

interface TrailNode {
  index: number;
  label: string;
  xPct: number;
  yPct: number;
}

const SEQUENCE = [
  '1', 'A', '2', 'B', '3', 'C', '4', 'D', '5', 'E',
  '6', 'F', '7', 'G', '8', 'H', '9', 'I', '10', 'J',
];

function generateNodes(): TrailNode[] {
  const cols = 5;
  const rows = 4;
  const slots: Array<{ xPct: number; yPct: number }> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const baseX = 11 + c * 19.5;
      const baseY = 14 + r * 24;
      const jitterX = (Math.random() - 0.5) * 6.5;
      const jitterY = (Math.random() - 0.5) * 7;
      slots.push({
        xPct: Math.max(8, Math.min(92, baseX + jitterX)),
        yPct: Math.max(10, Math.min(90, baseY + jitterY)),
      });
    }
  }
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return SEQUENCE.map((label, index) => ({
    index,
    label,
    xPct: slots[index].xPct,
    yPct: slots[index].yPct,
  }));
}

export default function TrailMakingBTest({ deviceProfile, onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [nodes] = useState<TrailNode[]>(() => generateNodes());
  const [nextIdx, setNextIdx] = useState(0);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  const startedAtRef = useRef<number | null>(null);
  const mistakesRef = useRef(0);
  const finishedRef = useRef(false);
  const wrongTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (startedAtRef.current !== null && !finishedRef.current) {
        const sec = (performance.now() - startedAtRef.current) / 1000;
        setElapsedSec(sec);
        onLiveStat?.(dict.gameplay.findNextNode, `${SEQUENCE[nextIdx] ?? '✓'} · ${sec.toFixed(1)}s`);
      }
    }, 90);
    return () => window.clearInterval(timer);
  }, [dict.gameplay.findNextNode, nextIdx, onLiveStat]);

  useEffect(() => {
    return () => {
      finishedRef.current = true;
      if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
    };
  }, []);

  const handleNodeTap = useCallback(
    (node: TrailNode) => {
      if (finishedRef.current) return;

      if (node.index === nextIdx) {
        if (startedAtRef.current === null) {
          startedAtRef.current = performance.now();
        }
        sensory.hit(nextIdx);
        const upcoming = nextIdx + 1;
        setNextIdx(upcoming);

        if (upcoming >= nodes.length) {
          finishedRef.current = true;
          const totalSec = Math.max(
            2,
            Math.round((performance.now() - (startedAtRef.current ?? performance.now())) / 100) / 10,
          );
          const accuracy = Math.round(
            (nodes.length / Math.max(1, nodes.length + mistakesRef.current)) * 100,
          );
          sensory.levelUp();
          onComplete({
            rawValue: totalSec,
            secondaryMetrics: [
              { labelKey: 'accuracy', value: `${accuracy}%` },
              { labelKey: 'mistakes', value: String(mistakesRef.current) },
              { labelKey: 'avgDecision', value: `${Math.round((totalSec * 1000) / nodes.length)} ms` },
            ],
          });
        }
      } else if (node.index > nextIdx) {
        mistakesRef.current += 1;
        sensory.error();
        setWrongIdx(node.index);
        if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = window.setTimeout(() => setWrongIdx(null), 220);
      }
    },
    [nextIdx, nodes.length, onComplete],
  );

  const completedNodes = useMemo(() => nodes.slice(0, nextIdx), [nextIdx, nodes]);
  const nodeSizeClass =
    deviceProfile === 'mobile' ? 'w-11 h-11 text-sm' : 'w-12 h-12 text-base';

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 select-none">
      <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)] mb-3">
        <span>
          {dict.gameplay.findNextNode}:{' '}
          <strong className="text-[var(--accent-primary)] text-sm">{SEQUENCE[nextIdx] ?? '✓'}</strong>
          {' · '}1 → A → 2 → B … 10 → J
        </span>
        <span className="tabular-nums">{elapsedSec.toFixed(1)}s</span>
      </div>

      <div className="flex-1 min-h-[380px] relative rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] nb-instrument-grid overflow-hidden">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {completedNodes.length > 1 && (
            <polyline
              fill="none"
              stroke="var(--accent-primary)"
              strokeOpacity="0.6"
              strokeWidth="0.65"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={completedNodes.map((n) => `${n.xPct},${n.yPct}`).join(' ')}
            />
          )}
        </svg>

        {nodes.map((node) => {
          const isDone = node.index < nextIdx;
          const isCurrentStart = node.index === 0 && nextIdx === 0;
          const isLastDone = node.index === nextIdx - 1;
          const isWrong = wrongIdx === node.index;
          const isLetter = Number.isNaN(Number(node.label));

          return (
            <button
              key={node.label}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                handleNodeTap(node);
              }}
              style={{
                left: `${node.xPct}%`,
                top: `${node.yPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute ${nodeSizeClass} rounded-full font-mono font-bold tabular-nums border transition-colors flex items-center justify-center ${
                isDone
                  ? isLastDone
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-hover)] text-[var(--accent-contrast)]'
                    : 'bg-[var(--accent-soft)] border-[var(--accent-primary)]/60 text-[var(--accent-primary)]'
                  : isWrong
                    ? 'bg-[#F43F5E]/25 border-[var(--state-error)] text-[var(--state-error)]'
                    : isCurrentStart
                      ? 'bg-[var(--surface-2)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : isLetter
                        ? 'bg-[var(--surface-2)] border-[var(--border-strong)] hover:border-[var(--accent-primary)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-subtle)] border-[var(--border-strong)] hover:border-[var(--accent-primary)] text-[var(--text-primary)]'
              }`}
            >
              {node.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
