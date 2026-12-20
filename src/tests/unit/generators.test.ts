import { describe, expect, it } from 'vitest';
import {
  generateAnomalyLevel,
  generateMathPatternQuestion,
  generateMentalRotationTrial,
  generateNBackSequence,
  generateNumericString,
  generateSchulteGrid,
  generateStroopTrial,
} from '../../core/generators';

describe('Pure Game Generators', () => {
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
