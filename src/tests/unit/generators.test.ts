import { describe, expect, it } from 'vitest';
import {
  CHANGE_PALETTE,
  CHIRAL_SHAPES,
  generateAnomalyLevel,
  generateChangeDetectionTrial,
  generateChoiceSequence,
  generateMathPatternQuestion,
  generateMentalRotationTrial,
  generateNBackSequence,
  generateNumericString,
  generateRavenMatrixPuzzle,
  generateSchulteGrid,
  generateSimonTrial,
  generateStroopTrial,
  solveTowerOfLondonOptimalMoves,
  type PolyominoCell,
} from '../../core/generators';
import { TOL_PUZZLES } from '../games/TowerOfLondonTest';

function normalizeShape(cells: PolyominoCell[]): string {
  const minX = Math.min(...cells.map((c) => c.x));
  const minY = Math.min(...cells.map((c) => c.y));
  return cells
    .map((c) => `${c.x - minX},${c.y - minY}`)
    .sort()
    .join(';');
}

function rotate90(cells: PolyominoCell[]): PolyominoCell[] {
  return cells.map((c) => ({ x: -c.y, y: c.x }));
}

function mirrorX(cells: PolyominoCell[]): PolyominoCell[] {
  return cells.map((c) => ({ x: -c.x, y: c.y }));
}

describe('Pure Game Generators & Mathematical Proofs', () => {
  it('generates a complete permutation of 1..25 for 5x5 Schulte Table', () => {
    const grid = generateSchulteGrid(5);
    expect(grid).toHaveLength(25);
    const sorted = [...grid].sort((a, b) => a - b);
    expect(sorted).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
  });

  it('generates valid Math & Pattern questions with 4 distinct options including the answer', () => {
    for (let difficulty = 1; difficulty <= 5; difficulty++) {
      for (let i = 0; i < 10; i++) {
        const q = generateMathPatternQuestion(difficulty);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.answer);
        expect(q.prompt.length).toBeGreaterThan(2);
      }
    }
  });

  it('generates accurate 2-Back spatial targets', () => {
    const seq = generateNBackSequence(20, 2);
    expect(seq).toHaveLength(20);
    expect(seq[0].isTarget).toBe(false);
    expect(seq[1].isTarget).toBe(false);
    for (let i = 2; i < seq.length; i++) {
      const actuallyMatches = seq[i].cellIndex === seq[i - 2].cellIndex;
      expect(seq[i].isTarget).toBe(actuallyMatches);
      expect(seq[i].cellIndex).toBeGreaterThanOrEqual(0);
      expect(seq[i].cellIndex).toBeLessThan(9);
    }
  });

  it('proves every Mental Rotation polyomino in CHIRAL_SHAPES is strictly chiral (mirrored != rotated)', () => {
    expect(CHIRAL_SHAPES.length).toBeGreaterThanOrEqual(6);
    for (const shape of CHIRAL_SHAPES) {
      const rotations = new Set<string>();
      let cur = shape;
      for (let r = 0; r < 4; r++) {
        rotations.add(normalizeShape(cur));
        cur = rotate90(cur);
      }
      let mir = mirrorX(shape);
      for (let r = 0; r < 4; r++) {
        expect(rotations.has(normalizeShape(mir))).toBe(false);
        mir = rotate90(mir);
      }
    }
  });

  it('proves via exact BFS that every Tower of London puzzle matches its optimalMoves', () => {
    expect(TOL_PUZZLES).toHaveLength(5);
    TOL_PUZZLES.forEach((puzzle, idx) => {
      const exactMoves = solveTowerOfLondonOptimalMoves(puzzle.start, puzzle.goal);
      expect(exactMoves, `Puzzle #${idx + 1} optimalMoves mismatch`).toBe(puzzle.optimalMoves);
    });
    // Same state requires 0 moves
    expect(solveTowerOfLondonOptimalMoves([['R'], [], []], [['R'], [], []])).toBe(0);
  });

  it('generates valid Simon spatial interference trials', () => {
    for (let i = 1; i <= 40; i++) {
      const trial = generateSimonTrial(i);
      expect(trial.id).toBe(i);
      expect(['left', 'right']).toContain(trial.correctSide);
      expect(['left', 'right']).toContain(trial.displaySide);
      expect(trial.isCongruent).toBe(trial.correctSide === trial.displaySide);
    }
  });

  it('generates valid Luck-Vogel Change Detection arrays with exact 0 or 1 color change', () => {
    for (let i = 1; i <= 40; i++) {
      const setSize = i % 2 === 0 ? 4 : 5;
      const trial = generateChangeDetectionTrial(i, setSize);
      expect(trial.studyTokens).toHaveLength(setSize);
      expect(trial.probeTokens).toHaveLength(setSize);
      // All spatial slots are unique and within 0..15
      const slots = trial.studyTokens.map((t) => t.slotIndex);
      expect(new Set(slots).size).toBe(setSize);
      for (const t of trial.studyTokens) {
        expect(t.slotIndex).toBeGreaterThanOrEqual(0);
        expect(t.slotIndex).toBeLessThan(16);
        expect(t.colorIdx).toBeGreaterThanOrEqual(0);
        expect(t.colorIdx).toBeLessThan(CHANGE_PALETTE.length);
      }

      const diffs = trial.studyTokens.filter(
        (t, idx) => t.colorIdx !== trial.probeTokens[idx].colorIdx,
      );
      if (trial.hasChanged) {
        expect(diffs).toHaveLength(1);
        expect(trial.changedSlot).toBe(diffs[0].slotIndex);
      } else {
        expect(diffs).toHaveLength(0);
        expect(trial.changedSlot).toBeNull();
      }
    }
  });

  it('generates valid 3x3 Raven Progressive Matrix puzzles across all rule families', () => {
    const seenTags = new Set<string>();
    for (let d = 1; d <= 12; d++) {
      const p = generateRavenMatrixPuzzle(d);
      seenTags.add(p.ruleTag);
      expect(p.grid).toHaveLength(9);
      expect(p.grid[8]).toBeNull();
      for (let i = 0; i < 8; i++) {
        expect(p.grid[i]).not.toBeNull();
      }
      expect(p.options).toHaveLength(4);
      expect(p.correctOptionIndex).toBeGreaterThanOrEqual(0);
      expect(p.correctOptionIndex).toBeLessThan(4);
      const uniqueKeys = new Set(
        p.options.map((o) => `${o.shape}|${o.count}|${o.rotationDeg}|${o.fill}`),
      );
      expect(uniqueKeys.size).toBe(4);
    }
    expect(seenTags.size).toBe(3);
  });

  it('generates Hick 4-Choice sequences without immediate triple repeats', () => {
    const seq = generateChoiceSequence(40, 4);
    expect(seq).toHaveLength(40);
    for (let i = 0; i < seq.length; i++) {
      expect(seq[i]).toBeGreaterThanOrEqual(0);
      expect(seq[i]).toBeLessThan(4);
      if (i >= 2) {
        expect(seq[i] === seq[i - 1] && seq[i] === seq[i - 2]).toBe(false);
      }
    }
  });

  it('generates valid Mental Rotation, Stroop, Anomaly, and Numeric strings', () => {
    const rot = generateMentalRotationTrial();
    expect(rot.baseCells.length).toBeGreaterThanOrEqual(5);
    expect(rot.compareRotationDeg).not.toBe(rot.baseRotationDeg);

    const stroop = generateStroopTrial();
    expect(stroop.isCongruent).toBe(stroop.inkKey === stroop.wordKey);

    const lvl1 = generateAnomalyLevel(1);
    const lvl15 = generateAnomalyLevel(15);
    expect(lvl1.oddIndex).toBeGreaterThanOrEqual(0);
    expect(lvl1.oddIndex).toBeLessThan(lvl1.gridSize * lvl1.gridSize);
    expect(lvl15.gridSize).toBeGreaterThan(lvl1.gridSize);

    const num = generateNumericString(7);
    expect(num).toMatch(/^[1-9][0-9]{6}$/);
  });
});
