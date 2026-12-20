import { describe, expect, it } from 'vitest';
import { ALL_TEST_IDS } from '../../core/analytics';
import { evaluateTestScore, formatRawMetric, scoreToPercentile } from '../../core/scoring';

describe('Scoring Engine (all 24 tests)', () => {
  it('bounds normalized scores to [0, 100] and percentiles to [1, 99] for every test', () => {
    for (const id of ALL_TEST_IDS) {
      for (const sample of [-50, 0, 10, 50, 200, 1000, Number.NaN]) {
        const res = evaluateTestScore(id, sample);
        expect(res.normalizedScore).toBeGreaterThanOrEqual(0);
        expect(res.normalizedScore).toBeLessThanOrEqual(100);
        expect(res.percentile).toBeGreaterThanOrEqual(1);
        expect(res.percentile).toBeLessThanOrEqual(99);
      }
    }
  });

  it('rewards lower values for speed/error metrics', () => {
    expect(evaluateTestScore('visual-reaction', 180).normalizedScore).toBeGreaterThan(
      evaluateTestScore('visual-reaction', 340).normalizedScore,
    );
    expect(evaluateTestScore('auditory-reaction', 150).normalizedScore).toBeGreaterThan(
      evaluateTestScore('auditory-reaction', 310).normalizedScore,
    );
    expect(evaluateTestScore('aim-trainer', 360).normalizedScore).toBeGreaterThan(
      evaluateTestScore('aim-trainer', 750).normalizedScore,
    );
    expect(evaluateTestScore('internal-rhythm', 25).normalizedScore).toBeGreaterThan(
      evaluateTestScore('internal-rhythm', 120).normalizedScore,
    );
    expect(evaluateTestScore('schulte-table', 18).normalizedScore).toBeGreaterThan(
      evaluateTestScore('schulte-table', 48).normalizedScore,
    );
    expect(evaluateTestScore('trail-making-b', 20).normalizedScore).toBeGreaterThan(
      evaluateTestScore('trail-making-b', 55).normalizedScore,
    );
  });

  it('rewards higher values for level/accuracy/WPM/throughput/point metrics', () => {
    expect(evaluateTestScore('typing-speed', 82).normalizedScore).toBeGreaterThan(
      evaluateTestScore('typing-speed', 35).normalizedScore,
    );
    expect(evaluateTestScore('number-memory', 11).normalizedScore).toBeGreaterThan(
      evaluateTestScore('number-memory', 5).normalizedScore,
    );
    expect(evaluateTestScore('tracking', 88).normalizedScore).toBeGreaterThan(
      evaluateTestScore('tracking', 42).normalizedScore,
    );
    expect(evaluateTestScore('n-back', 92).normalizedScore).toBeGreaterThan(
      evaluateTestScore('n-back', 55).normalizedScore,
    );
    expect(evaluateTestScore('fitts-shuttle', 5.8).normalizedScore).toBeGreaterThan(
      evaluateTestScore('fitts-shuttle', 2.4).normalizedScore,
    );
    expect(evaluateTestScore('eriksen-flanker', 36).normalizedScore).toBeGreaterThan(
      evaluateTestScore('eriksen-flanker', 12).normalizedScore,
    );
    expect(evaluateTestScore('wisconsin-sort', 20).normalizedScore).toBeGreaterThan(
      evaluateTestScore('wisconsin-sort', 8).normalizedScore,
    );
    expect(evaluateTestScore('digit-symbol', 42).normalizedScore).toBeGreaterThan(
      evaluateTestScore('digit-symbol', 16).normalizedScore,
    );
    expect(evaluateTestScore('tower-of-london', 95).normalizedScore).toBeGreaterThan(
      evaluateTestScore('tower-of-london', 55).normalizedScore,
    );
  });

  it('produces monotonic percentiles and readable formatted strings', () => {
    expect(scoreToPercentile(90)).toBeGreaterThan(scoreToPercentile(50));
    expect(scoreToPercentile(50)).toBeGreaterThan(scoreToPercentile(20));
    expect(formatRawMetric('visual-reaction', 214.4, 'pt-BR')).toBe('214 ms');
    expect(formatRawMetric('typing-speed', 68, 'en-US')).toBe('68 WPM');
    expect(formatRawMetric('schulte-table', 21.3, 'en-US')).toContain('21.3');
    expect(formatRawMetric('fitts-shuttle', 4.65, 'en-US')).toBe('4.65 bits/s');
    expect(formatRawMetric('trail-making-b', 24.5, 'en-US')).toBe('24.5 s');
    expect(formatRawMetric('tower-of-london', 87.5, 'en-US')).toBe('87.5%');
  });
});
