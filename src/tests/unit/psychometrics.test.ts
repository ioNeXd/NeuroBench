import { describe, expect, it } from 'vitest';
import {
  computeCowanK,
  computeInverseEfficiencyScore,
  computeLinearSlope,
  computeRobustRtStats,
  computeSignalDetection,
  inverseNormalCdf,
  median,
} from '../../core/psychometrics';

describe('Psychometric & Cognitive Chronometry Engine', () => {
  describe('median()', () => {
    it('computes exact median for odd, even, unsorted, and dirty arrays', () => {
      expect(median([])).toBe(0);
      expect(median([Number.NaN, Infinity])).toBe(0);
      expect(median([310, 190, 220])).toBe(220);
      expect(median([400, 200, 300, 100])).toBe(250);
      expect(median([210, Number.NaN, 250, 230])).toBe(230);
    });
  });

  describe('computeRobustRtStats()', () => {
    it('returns zeroed metrics for empty or invalid samples', () => {
      const empty = computeRobustRtStats([]);
      expect(empty.count).toBe(0);
      expect(empty.medianMs).toBe(0);
      expect(empty.lapses).toBe(0);

      const neg = computeRobustRtStats([-50, 0, Number.NaN]);
      expect(neg.count).toBe(0);
    });

    it('resists Ex-Gaussian right-tail lapses using Median and Scaled MAD (Leys et al., 2013)', () => {
      // 4 crisp 210-230ms trials + 1 severe 1200ms attentional lapse
      const stats = computeRobustRtStats([210, 220, 225, 230, 1200], 500);
      expect(stats.count).toBe(5);
      expect(stats.medianMs).toBe(225);
      expect(stats.meanMs).toBeGreaterThan(400); // Mean gets heavily distorted
      expect(stats.bestMs).toBe(210);
      expect(stats.lapses).toBe(1);
      // Scaled MAD = 1.4826 * median(|210-225|=15, |220-225|=5, 0, 5, 975) = 1.4826 * 5 ≈ 7
      expect(stats.madMs).toBe(7);
      expect(stats.consistencyScore).toBeGreaterThan(85);
      expect(stats.consistencyScore).toBeLessThanOrEqual(100);
    });

    it('penalizes erratic intra-individual variability (IIV) with lower consistencyScore', () => {
      const steady = computeRobustRtStats([220, 224, 218, 222, 221]);
      const erratic = computeRobustRtStats([160, 410, 190, 470, 230]);
      expect(steady.consistencyScore).toBeGreaterThan(erratic.consistencyScore);
      expect(erratic.covPct).toBeGreaterThan(steady.covPct);
    });
  });

  describe('inverseNormalCdf()', () => {
    it('matches standard normal z-quantiles accurately and symmetrically', () => {
      expect(inverseNormalCdf(0.5)).toBeCloseTo(0, 6);
      expect(inverseNormalCdf(0.841344746)).toBeCloseTo(1, 5);
      expect(inverseNormalCdf(0.158655254)).toBeCloseTo(-1, 5);
      expect(inverseNormalCdf(0.977249868)).toBeCloseTo(2, 5);
      expect(inverseNormalCdf(0.022750132)).toBeCloseTo(-2, 5);
      // Extreme tails stay finite via clamping
      expect(Number.isFinite(inverseNormalCdf(0))).toBe(true);
      expect(Number.isFinite(inverseNormalCdf(1))).toBe(true);
      expect(inverseNormalCdf(0.001)).toBeCloseTo(-inverseNormalCdf(0.999), 5);
    });
  });

  describe('computeSignalDetection() (Hautus 1995 log-linear)', () => {
    it('produces high finite d-prime on perfect discrimination and ~0 on chance', () => {
      const perfect = computeSignalDetection(10, 0, 0, 10);
      expect(Number.isFinite(perfect.dPrime)).toBe(true);
      expect(perfect.dPrime).toBeGreaterThan(2.8);
      expect(Math.abs(perfect.criterion)).toBeLessThan(0.05);

      const chance = computeSignalDetection(5, 5, 5, 5);
      expect(chance.dPrime).toBe(0);
      expect(chance.criterion).toBe(0);
    });

    it('captures liberal (c < 0) vs conservative (c > 0) response bias', () => {
      // Liberal: says "yes" to almost everything (high hits, high false alarms)
      const liberal = computeSignalDetection(9, 1, 8, 2);
      expect(liberal.criterion).toBeLessThan(0);

      // Conservative: says "no" to almost everything (low hits, low false alarms)
      const conservative = computeSignalDetection(2, 8, 1, 9);
      expect(conservative.criterion).toBeGreaterThan(0);
    });
  });

  describe('computeInverseEfficiencyScore() (Townsend & Ashby, 1978)', () => {
    it('scales RT inversely by proportion correct and handles edge inputs', () => {
      expect(computeInverseEfficiencyScore(400, 1.0)).toBe(400);
      expect(computeInverseEfficiencyScore(400, 0.8)).toBe(500);
      expect(computeInverseEfficiencyScore(400, 0.5)).toBe(800);
      // Clamped at 0.25 accuracy floor so IES never blows up to Infinity
      expect(computeInverseEfficiencyScore(400, 0)).toBe(1600);
      expect(computeInverseEfficiencyScore(0, 0.9)).toBe(0);
      expect(computeInverseEfficiencyScore(Number.NaN, 0.9)).toBe(0);
    });
  });

  describe('computeCowanK() (Cowan, 2001)', () => {
    it('computes K = N * (H - FA) clamped to [0, N]', () => {
      expect(computeCowanK(4, 1, 0)).toBe(4);
      expect(computeCowanK(4, 0.85, 0.1)).toBe(3);
      expect(computeCowanK(5, 0.5, 0.5)).toBe(0);
      // Negative (FA > H) clamps to 0
      expect(computeCowanK(5, 0.2, 0.6)).toBe(0);
    });
  });

  describe('computeLinearSlope()', () => {
    it('measures positive learning trends, flat lines, and negative fatigue trends', () => {
      expect(computeLinearSlope([])).toBe(0);
      expect(computeLinearSlope([75])).toBe(0);
      expect(computeLinearSlope([50, 50, 50, 50])).toBe(0);
      expect(computeLinearSlope([60, 65, 70, 75])).toBe(5);
      expect(computeLinearSlope([90, 80, 70, 60])).toBe(-10);
    });
  });
});
