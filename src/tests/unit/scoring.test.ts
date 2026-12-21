import { describe, expect, it } from 'vitest';
import { ALL_TEST_IDS } from '../../core/analytics';
import { evaluateTestScore, formatRawMetric, scoreToPercentile } from '../../core/scoring';
import { TEST_BY_ID } from '../registry';

describe('Scoring Engine (all 30 tests)', () => {
  it('bounds normalized scores to [0, 100] and percentiles to [1, 99] for every test', () => {
    expect(ALL_TEST_IDS).toHaveLength(30);
    for (const id of ALL_TEST_IDS) {
      for (const sample of [-50, 0, 1.5, 10, 50, 200, 1000, Number.NaN, Infinity, -Infinity]) {
        const res = evaluateTestScore(id, sample);
        expect(res.normalizedScore).toBeGreaterThanOrEqual(0);
        expect(res.normalizedScore).toBeLessThanOrEqual(100);
        expect(res.percentile).toBeGreaterThanOrEqual(1);
        expect(res.percentile).toBeLessThanOrEqual(99);
        expect([
          'tierElite',
          'tierAdvanced',
          'tierAboveAverage',
          'tierAverage',
          'tierDeveloping',
        ]).toContain(res.tierKey);
      }
    }
  });

  it('enforces correct monotonicity direction for every single one of the 30 tests', () => {
    const samplePairs: Record<(typeof ALL_TEST_IDS)[number], [number, number]> = {
      // Lower is better: [better, worse]
      'visual-reaction': [180, 380],
      'auditory-reaction': [150, 340],
      'pvt-vigilance': [230, 460],
      'aim-trainer': [350, 820],
      'internal-rhythm': [24, 140],
      'choice-reaction': [310, 620],
      'schulte-table': [18, 52],
      'trail-making-b': [19, 58],
      // Higher is better: [better, worse]
      'go-no-go': [30, 8],
      'eriksen-flanker': [36, 12],
      tracking: [88, 35],
      'fitts-shuttle': [6.0, 2.2],
      'visual-memory': [12, 4],
      'sequence-memory': [13, 4],
      'number-memory': [11, 5],
      'verbal-memory': [62, 16],
      'change-detection': [4.2, 1.6],
      'anomaly-detection': [20, 6],
      'mental-rotation': [22, 6],
      'simon-task': [34, 10],
      stroop: [26, 8],
      'math-patterns': [22, 6],
      'n-back': [94, 48],
      'wisconsin-sort': [20, 8],
      'matrix-reasoning': [9, 3],
      'chimp-test': [12, 5],
      'typing-speed': [84, 28],
      'digit-symbol': [42, 16],
      'tower-of-london': [96, 52],
      'backward-span': [8, 3],
    };

    for (const id of ALL_TEST_IDS) {
      const [betterRaw, worseRaw] = samplePairs[id];
      const mod = TEST_BY_ID[id];
      if (mod.higherIsBetter) {
        expect(betterRaw).toBeGreaterThan(worseRaw);
      } else {
        expect(betterRaw).toBeLessThan(worseRaw);
      }
      const betterEval = evaluateTestScore(id, betterRaw);
      const worseEval = evaluateTestScore(id, worseRaw);
      expect(betterEval.normalizedScore, `Monotonicity failed for ${id}`).toBeGreaterThan(
        worseEval.normalizedScore,
      );
      expect(betterEval.percentile, `Percentile monotonicity failed for ${id}`).toBeGreaterThan(
        worseEval.percentile,
      );
    }
  });

  it('produces monotonic percentiles, calibrated tiers, and readable formatted strings', () => {
    expect(scoreToPercentile(95)).toBeGreaterThan(scoreToPercentile(75));
    expect(scoreToPercentile(75)).toBeGreaterThan(scoreToPercentile(50));
    expect(scoreToPercentile(50)).toBeGreaterThan(scoreToPercentile(20));

    // Tier classification checks
    expect(evaluateTestScore('matrix-reasoning', 10).tierKey).toBe('tierElite');
    expect(evaluateTestScore('matrix-reasoning', 1).tierKey).toBe('tierDeveloping');

    // Metric formatting checks
    expect(formatRawMetric('visual-reaction', 214.4, 'pt-BR')).toBe('214 ms');
    expect(formatRawMetric('pvt-vigilance', 268.2, 'en-US')).toBe('268 ms');
    expect(formatRawMetric('choice-reaction', 342.7, 'en-US')).toBe('343 ms');
    expect(formatRawMetric('typing-speed', 68, 'en-US')).toBe('68 WPM');
    expect(formatRawMetric('schulte-table', 21.3, 'en-US')).toContain('21.3');
    expect(formatRawMetric('fitts-shuttle', 4.65, 'en-US')).toBe('4.65 bits/s');
    expect(formatRawMetric('change-detection', 3.45, 'en-US')).toBe('K = 3.45');
    expect(formatRawMetric('trail-making-b', 24.5, 'en-US')).toBe('24.5 s');
    expect(formatRawMetric('tower-of-london', 87.5, 'en-US')).toBe('87.5%');
  });
});
