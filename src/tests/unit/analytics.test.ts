import { describe, expect, it } from 'vitest';
import { computePeriodSummary, computeStreakDays } from '../../core/analytics';
import type { PillarId, TestAttempt, TestId } from '../../core/types';

function makeAttempt(
  testId: TestId,
  pillar: PillarId,
  normalizedScore: number,
  rawValue: number,
  daysAgo: number,
  inputProfile: 'pointer' | 'touch' = 'pointer',
  now = new Date('2026-06-15T14:00:00Z'),
): TestAttempt {
  const dt = new Date(now.getTime() - daysAgo * 86400_000);
  return {
    id: `att_${testId}_${daysAgo}_${Math.random()}`,
    accountId: 'acc_test',
    testId,
    pillar,
    inputProfile,
    rawValue,
    secondaryMetrics: [],
    normalizedScore,
    percentile: normalizedScore,
    timestamp: dt.toISOString(),
  };
}

describe('Temporal Analytics Engine (Daily, Weekly, Monthly, Annual)', () => {
  const now = new Date('2026-06-15T14:00:00Z');

  it('computes weekly averages and positive delta against previous 7-day window', () => {
    const attempts: TestAttempt[] = [
      // Current 7 days
      makeAttempt('visual-reaction', 'reflex', 80, 210, 0, 'pointer', now),
      makeAttempt('typing-speed', 'processing', 70, 62, 2, 'pointer', now),
      // Previous 7 days (8-12 days ago)
      makeAttempt('visual-reaction', 'reflex', 60, 275, 9, 'pointer', now),
      makeAttempt('typing-speed', 'processing', 60, 50, 10, 'pointer', now),
    ];

    const summary = computePeriodSummary(attempts, 'weekly', 'all', 'pt-BR', now);
    expect(summary.totalAttempts).toBe(2);
    expect(summary.overallAverage).toBe(75);
    expect(summary.previousOverallAverage).toBe(60);
    expect(summary.deltaOverall).toBe(15);
    expect(summary.pillarAverages.reflex).toBe(80);
    expect(summary.pillarAverages.processing).toBe(70);
    expect(summary.timeline).toHaveLength(7);
  });

  it('supports daily, monthly, and annual windows with correct timeline bucket counts', () => {
    const attempts: TestAttempt[] = [
      makeAttempt('aim-trainer', 'motor', 78, 410, 0, 'pointer', now),
      makeAttempt('schulte-table', 'perception', 66, 28, 12, 'touch', now),
      makeAttempt('stroop', 'logic', 84, 24, 120, 'pointer', now),
    ];

    const daily = computePeriodSummary(attempts, 'daily', 'all', 'en-US', now);
    const monthly = computePeriodSummary(attempts, 'monthly', 'all', 'en-US', now);
    const annual = computePeriodSummary(attempts, 'annual', 'all', 'en-US', now);

    expect(daily.timeline).toHaveLength(6);
    expect(daily.totalAttempts).toBe(1);
    expect(monthly.timeline).toHaveLength(6);
    expect(monthly.totalAttempts).toBe(2);
    expect(annual.timeline).toHaveLength(12);
    expect(annual.totalAttempts).toBe(3);
  });

  it('separates pointer vs touch input profiles accurately', () => {
    const attempts: TestAttempt[] = [
      makeAttempt('visual-reaction', 'reflex', 88, 190, 0, 'pointer', now),
      makeAttempt('visual-reaction', 'reflex', 62, 270, 0, 'touch', now),
    ];

    const pointerOnly = computePeriodSummary(attempts, 'daily', 'pointer', 'pt-BR', now);
    const touchOnly = computePeriodSummary(attempts, 'daily', 'touch', 'pt-BR', now);

    expect(pointerOnly.overallAverage).toBe(88);
    expect(touchOnly.overallAverage).toBe(62);
  });

  it('computes consecutive active day streaks accurately', () => {
    const attempts: TestAttempt[] = [
      makeAttempt('visual-reaction', 'reflex', 70, 240, 0, 'pointer', now),
      makeAttempt('stroop', 'logic', 72, 18, 1, 'pointer', now),
      makeAttempt('chimp-test', 'processing', 75, 9, 2, 'pointer', now),
      // Gap on day 3
      makeAttempt('number-memory', 'memory', 80, 9, 4, 'pointer', now),
    ];

    expect(computeStreakDays(attempts, now)).toBe(3);
    expect(computeStreakDays([], now)).toBe(0);
  });

  it('tracks all 30 perTest summaries, bestPillar, and lower-is-better bestRaw on new tests', () => {
    const empty = computePeriodSummary([], 'weekly', 'all', 'en-US', now);
    expect(empty.overallAverage).toBeNull();
    expect(empty.bestPillar).toBeNull();
    expect(Object.keys(empty.perTest)).toHaveLength(30);

    const attempts: TestAttempt[] = [
      makeAttempt('pvt-vigilance', 'reflex', 84, 240, 0, 'pointer', now),
      makeAttempt('pvt-vigilance', 'reflex', 72, 310, 1, 'pointer', now),
      makeAttempt('choice-reaction', 'motor', 80, 340, 0, 'pointer', now),
      makeAttempt('choice-reaction', 'motor', 90, 295, 1, 'pointer', now),
      makeAttempt('change-detection', 'memory', 65, 3.1, 0, 'pointer', now),
      makeAttempt('change-detection', 'memory', 82, 4.1, 1, 'pointer', now),
    ];

    const summary = computePeriodSummary(attempts, 'weekly', 'all', 'en-US', now);
    expect(summary.perTest['pvt-vigilance'].bestRaw).toBe(240);
    expect(summary.perTest['choice-reaction'].bestRaw).toBe(295);
    expect(summary.perTest['change-detection'].bestRaw).toBe(4.1);
    expect(summary.bestPillar).toBe('motor');
  });
});
