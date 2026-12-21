import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

type Bead = 'C' | 'A' | 'R';
type PegState = [Bead[], Bead[], Bead[]];

export interface TolPuzzle {
  start: PegState;
  goal: PegState;
  optimalMoves: number;
}

const PEG_CAPACITIES: [number, number, number] = [3, 2, 1];

// 5 verified Shallice Tower of London problems with exact BFS-verified 1..5 optimal move counts
export const TOL_PUZZLES: TolPuzzle[] = [
  {
    start: [['R', 'C'], ['A'], []],
    goal: [['R'], ['A', 'C'], []],
    optimalMoves: 1,
  },
  {
    start: [['R', 'C'], ['A'], []],
    goal: [['R'], ['C'], ['A']],
    optimalMoves: 2,
  },
  {
    start: [['R', 'C'], ['A'], []],
    goal: [['R', 'A', 'C'], [], []],
    optimalMoves: 3,
  },
  {
    start: [['R', 'C'], ['A'], []],
    goal: [['A'], ['C', 'R'], []],
    optimalMoves: 4,
  },
  {
    start: [['R', 'C'], ['A'], []],
    goal: [['C', 'A'], ['R'], []],
    optimalMoves: 5,
  },
];

const TOTAL_OPTIMAL = TOL_PUZZLES.reduce((s, p) => s + p.optimalMoves, 0);

const BEAD_STYLE: Record<Bead, { bg: string; border: string; text: string }> = {
  C: { bg: '#06B6D4', border: '#22D3EE', text: '#080B12' },
  A: { bg: '#F59E0B', border: '#FBBF24', text: '#080B12' },
  R: { bg: '#F43F5E', border: '#FB7185', text: '#FFFFFF' },
};

function clonePegs(p: PegState): PegState {
  return [[...p[0]], [...p[1]], [...p[2]]];
}

function pegsEqual(a: PegState, b: PegState): boolean {
  for (let i = 0; i < 3; i++) {
    if (a[i].length !== b[i].length) return false;
    for (let j = 0; j < a[i].length; j++) {
      if (a[i][j] !== b[i][j]) return false;
    }
  }
  return true;
}

function MiniTargetBoard({ goal }: { goal: PegState }) {
  return (
    <div className="px-4 py-3 rounded-lg bg-[var(--surface-1)] border border-[var(--border-subtle)] flex items-end justify-center gap-5">
      {goal.map((peg, idx) => {
        const cap = PEG_CAPACITIES[idx];
        return (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="relative w-8 flex flex-col-reverse items-center justify-start gap-1 pb-1"
              style={{ height: cap * 24 + 8 }}
            >
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 rounded-t bg-[var(--border-strong)]"
                style={{ height: cap * 24 + 4 }}
              />
              {peg.map((b, bi) => (
                <span
                  key={bi}
                  style={{ backgroundColor: BEAD_STYLE[b].bg, color: BEAD_STYLE[b].text }}
                  className="relative z-10 w-5 h-5 rounded-full text-[10px] font-mono font-bold flex items-center justify-center"
                >
                  {b}
                </span>
              ))}
            </div>
            <div className="w-9 h-1 rounded-full bg-[var(--border-strong)]" />
          </div>
        );
      })}
    </div>
  );
}

export default function TowerOfLondonTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [pegs, setPegs] = useState<PegState>(() => clonePegs(TOL_PUZZLES[0].start));
  const [pickedPeg, setPickedPeg] = useState<number | null>(null);
  const [movesInPuzzle, setMovesInPuzzle] = useState(0);
  const [solvedFlash, setSolvedFlash] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);

  const statsRef = useRef({
    totalMoves: 0,
    optimalSolves: 0,
    firstMoveLatencies: [] as number[],
    puzzleShownAt: performance.now(),
    movedInCurrent: false,
    finished: false,
  });

  useEffect(() => {
    return () => {
      statsRef.current.finished = true;
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const puzzle = TOL_PUZZLES[puzzleIdx];

  useEffect(() => {
    onLiveStat?.(
      dict.arena.level,
      `${puzzleIdx + 1}/${TOL_PUZZLES.length} · ${movesInPuzzle}/${puzzle.optimalMoves}`,
    );
  }, [dict.arena.level, movesInPuzzle, onLiveStat, puzzle.optimalMoves, puzzleIdx]);

  const handlePegClick = useCallback(
    (pegIndex: number) => {
      const s = statsRef.current;
      if (s.finished || solvedFlash) return;

      if (pickedPeg === null) {
        if (pegs[pegIndex].length === 0) {
          sensory.error();
          return;
        }
        sensory.click();
        setPickedPeg(pegIndex);
        return;
      }

      if (pickedPeg === pegIndex) {
        sensory.click();
        setPickedPeg(null);
        return;
      }

      if (pegs[pegIndex].length >= PEG_CAPACITIES[pegIndex]) {
        sensory.error();
        return;
      }

      const next = clonePegs(pegs);
      const bead = next[pickedPeg].pop();
      if (!bead) return;
      next[pegIndex].push(bead);

      if (!s.movedInCurrent) {
        s.movedInCurrent = true;
        s.firstMoveLatencies.push(performance.now() - s.puzzleShownAt);
      }

      const nextMoves = movesInPuzzle + 1;
      s.totalMoves += 1;
      setPegs(next);
      setPickedPeg(null);
      setMovesInPuzzle(nextMoves);
      sensory.hit(nextMoves);

      if (pegsEqual(next, puzzle.goal)) {
        if (nextMoves <= puzzle.optimalMoves) {
          s.optimalSolves += 1;
        }
        setSolvedFlash(true);
        sensory.levelUp();

        advanceTimerRef.current = window.setTimeout(() => {
          if (s.finished) return;
          const nextIdx = puzzleIdx + 1;
          if (nextIdx >= TOL_PUZZLES.length) {
            s.finished = true;
            const efficiency = Math.min(
              100,
              Math.round((TOTAL_OPTIMAL / Math.max(TOTAL_OPTIMAL, s.totalMoves)) * 1000) / 10,
            );
            const avgPlanMs =
              s.firstMoveLatencies.length > 0
                ? Math.round(
                    s.firstMoveLatencies.reduce((a, b) => a + b, 0) / s.firstMoveLatencies.length,
                  )
                : 0;
            onComplete({
              rawValue: efficiency,
              secondaryMetrics: [
                { labelKey: 'optimalSolves', value: `${s.optimalSolves}/${TOL_PUZZLES.length}` },
                { labelKey: 'totalMoves', value: `${s.totalMoves} (${TOTAL_OPTIMAL} min)` },
                { labelKey: 'avgDecision', value: `${avgPlanMs} ms` },
              ],
            });
          } else {
            setPuzzleIdx(nextIdx);
            setPegs(clonePegs(TOL_PUZZLES[nextIdx].start));
            setMovesInPuzzle(0);
            setSolvedFlash(false);
            s.puzzleShownAt = performance.now();
            s.movedInCurrent = false;
          }
        }, 420);
      }
    },
    [movesInPuzzle, onComplete, pegs, pickedPeg, puzzle.goal, puzzle.optimalMoves, puzzleIdx, solvedFlash],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === '1') handlePegClick(0);
      else if (e.key === '2') handlePegClick(1);
      else if (e.key === '3') handlePegClick(2);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePegClick]);

  return (
    <div className="flex-1 flex flex-col justify-between p-4 sm:p-7 select-none nb-instrument-grid">
      <div className="w-full max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <div className="text-xs font-mono text-[var(--text-secondary)]">
            {dict.gameplay.tolTargetLabel} · {puzzleIdx + 1}/{TOL_PUZZLES.length}
          </div>
          <div className="text-sm text-[var(--text-secondary)] mt-1">
            {dict.gameplay.tolOptimalMoves}:{' '}
            <strong className="font-mono text-[var(--accent-primary)] tabular-nums">{puzzle.optimalMoves}</strong>
            {' · '}
            {dict.gameplay.tolMovesUsed}:{' '}
            <strong className="font-mono text-[var(--text-primary)] tabular-nums">{movesInPuzzle}</strong>
          </div>
        </div>

        <MiniTargetBoard goal={puzzle.goal} />
      </div>

      <div
        className={`w-full max-w-xl mx-auto my-6 p-6 rounded-xl bg-[var(--surface-1)] border transition-colors ${
          solvedFlash ? 'border-[var(--state-success)]' : 'border-[var(--border-subtle)]'
        }`}
      >
        <div className="grid grid-cols-3 gap-4 sm:gap-8 items-end">
          {pegs.map((peg, idx) => {
            const cap = PEG_CAPACITIES[idx];
            const isPicked = pickedPeg === idx;
            const canDrop = pickedPeg !== null && pickedPeg !== idx && peg.length < cap;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePegClick(idx)}
                className={`pt-4 pb-3 px-2 rounded-xl border transition-colors flex flex-col items-center justify-end ${
                  isPicked
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)]'
                    : canDrop
                      ? 'bg-[var(--surface-2)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div
                  className="relative w-14 flex flex-col-reverse items-center justify-start gap-2 pb-2"
                  style={{ height: 152 }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 rounded-t bg-[var(--border-strong)]"
                    style={{ height: cap * 44 + 10 }}
                  />

                  {peg.map((b, bi) => {
                    const isTopPicked = isPicked && bi === peg.length - 1;
                    return (
                      <span
                        key={`${idx}-${bi}`}
                        style={{
                          backgroundColor: BEAD_STYLE[b].bg,
                          borderColor: BEAD_STYLE[b].border,
                          color: BEAD_STYLE[b].text,
                        }}
                        className={`relative z-10 w-10 h-10 rounded-full border-2 font-mono font-bold text-sm flex items-center justify-center transition-transform ${
                          isTopPicked ? '-translate-y-4 scale-105' : ''
                        }`}
                      >
                        {b}
                      </span>
                    );
                  })}
                </div>

                <div className="w-full h-1.5 rounded-full bg-[var(--border-strong)] mb-2" />
                <span className="text-[11px] font-mono text-[var(--text-secondary)] tabular-nums">
                  [{idx + 1}] max {cap}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs text-[var(--text-muted)]">
        {dict.gameplay.tolControlsHint}
      </p>
    </div>
  );
}
