import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

type Bead = 'C' | 'A' | 'R'; // Cyan, Amber, Rose (dual-coded with letter for accessibility)
type PegState = [Bead[], Bead[], Bead[]]; // Bottom -> Top per peg

interface TolPuzzle {
  start: PegState;
  goal: PegState;
  optimalMoves: number;
}

const PEG_CAPACITIES: [number, number, number] = [3, 2, 1];

// 5 verified Shallice Tower of London problems with exact BFS-verified optimal move counts
const PUZZLES: TolPuzzle[] = [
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
    goal: [['C', 'A'], ['R'], []],
    optimalMoves: 3,
  },
  {
    start: [['R', 'C', 'A'], [], []],
    goal: [['A', 'C'], ['R'], []],
    optimalMoves: 4,
  },
  {
    start: [['R', 'C'], ['A'], []],
    goal: [['A', 'R', 'C'], [], []],
    optimalMoves: 4,
  },
];

const TOTAL_OPTIMAL = PUZZLES.reduce((s, p) => s + p.optimalMoves, 0);

const BEAD_STYLE: Record<Bead, { bg: string; border: string; text: string }> = {
  C: { bg: '#06B6D4', border: '#22D3EE', text: '#080B12' },
  A: { bg: '#F59E0B', border: '#FBBF24', text: '#080B12' },
  R: { bg: '#F43F5E', border: '#FB7185', text: '#080B12' },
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
    <div className="px-4 py-3 rounded-lg bg-[#0F141F] border border-[#1D273B] flex items-end justify-center gap-5">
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
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 rounded-t bg-[#334155]"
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
            <div className="w-9 h-1 rounded-full bg-[#334155]" />
          </div>
        );
      })}
    </div>
  );
}

export default function TowerOfLondonTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [pegs, setPegs] = useState<PegState>(() => clonePegs(PUZZLES[0].start));
  const [pickedPeg, setPickedPeg] = useState<number | null>(null);
  const [movesInPuzzle, setMovesInPuzzle] = useState(0);
  const [solvedFlash, setSolvedFlash] = useState(false);

  const statsRef = useRef({
    totalMoves: 0,
    optimalSolves: 0,
    firstMoveLatencies: [] as number[],
    puzzleShownAt: performance.now(),
    movedInCurrent: false,
    finished: false,
  });

  const puzzle = PUZZLES[puzzleIdx];

  useEffect(() => {
    onLiveStat?.(
      dict.arena.level,
      `${puzzleIdx + 1}/${PUZZLES.length} · ${movesInPuzzle}/${puzzle.optimalMoves}`,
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

        window.setTimeout(() => {
          const nextIdx = puzzleIdx + 1;
          if (nextIdx >= PUZZLES.length) {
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
                { labelKey: 'optimalSolves', value: `${s.optimalSolves}/${PUZZLES.length}` },
                { labelKey: 'totalMoves', value: `${s.totalMoves} (${TOTAL_OPTIMAL} min)` },
                { labelKey: 'avgDecision', value: `${avgPlanMs} ms` },
              ],
            });
          } else {
            setPuzzleIdx(nextIdx);
            setPegs(clonePegs(PUZZLES[nextIdx].start));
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
      {/* Top Row: Target Blueprint + Move Budget */}
      <div className="w-full max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <div className="text-xs font-mono text-[#94A3B8]">
            {dict.gameplay.tolTargetLabel} · {puzzleIdx + 1}/{PUZZLES.length}
          </div>
          <div className="text-sm text-[#CBD5E1] mt-1">
            {dict.gameplay.tolOptimalMoves}:{' '}
            <strong className="font-mono text-[#22D3EE] tabular-nums">{puzzle.optimalMoves}</strong>
            {' · '}
            {dict.gameplay.tolMovesUsed}:{' '}
            <strong className="font-mono text-[#E6EDF5] tabular-nums">{movesInPuzzle}</strong>
          </div>
        </div>

        <MiniTargetBoard goal={puzzle.goal} />
      </div>

      {/* Interactive 3-Peg Board */}
      <div
        className={`w-full max-w-xl mx-auto my-6 p-6 rounded-xl bg-[#0F141F] border transition-colors ${
          solvedFlash ? 'border-[#10B981]' : 'border-[#1D273B]'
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
                    ? 'bg-[#06B6D4]/12 border-[#22D3EE]'
                    : canDrop
                      ? 'bg-[#161D2C]/80 border-[#06B6D4]/50 hover:border-[#22D3EE]'
                      : 'bg-[#0C101A]/70 border-[#1D273B] hover:border-[#2E3D59]'
                }`}
              >
                <div
                  className="relative w-14 flex flex-col-reverse items-center justify-start gap-2 pb-2"
                  style={{ height: 152 }}
                >
                  {/* Peg Rod calibrated to capacity */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 rounded-t bg-[#2E3D59]"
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

                <div className="w-full h-1.5 rounded-full bg-[#334155] mb-2" />
                <span className="text-[11px] font-mono text-[#94A3B8] tabular-nums">
                  [{idx + 1}] max {cap}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs text-[#64748B]">
        {dict.gameplay.tolControlsHint}
      </p>
    </div>
  );
}
