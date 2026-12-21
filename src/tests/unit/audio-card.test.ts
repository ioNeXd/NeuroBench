import { describe, expect, it } from 'vitest';
import { ALL_TEST_IDS, computePeriodSummary } from '../../core/analytics';
import { sensory } from '../../core/audio';
import { buildTextSummary } from '../../core/cardGenerator';
import { enUS } from '../../core/i18n/en-US';
import { ptBR } from '../../core/i18n/pt-BR';
import { formatRawMetric } from '../../core/scoring';
import { createDefaultAccount } from '../../core/storage';
import { PILLAR_ORDER, type TestAttempt } from '../../core/types';

describe('Sensory Engine & Share Summary Formatting', () => {
  it('executes every SensoryEngine method safely in headless Node both muted and unmuted', () => {
    const modes = [true, false];
    for (const enabled of modes) {
      sensory.soundEnabled = enabled;
      sensory.hapticsEnabled = enabled;
      expect(() => sensory.click()).not.toThrow();
      expect(() => sensory.hit(0)).not.toThrow();
      expect(() => sensory.hit(12)).not.toThrow();
      expect(() => sensory.success()).not.toThrow();
      expect(() => sensory.tone(520, 0.08, 0.1)).not.toThrow();
      expect(() => sensory.sequenceNote(3)).not.toThrow();
      expect(() => sensory.metronome(true)).not.toThrow();
      expect(() => sensory.metronome(false)).not.toThrow();
      expect(() => sensory.auditoryCue()).not.toThrow();
      expect(() => sensory.error()).not.toThrow();
      expect(() => sensory.levelUp()).not.toThrow();
      expect(() => sensory.recordFanfare()).not.toThrow();
      expect(() => sensory.vibrate(15)).not.toThrow();
      expect(() => sensory.vibrate([10, 20, 10])).not.toThrow();
    }
    sensory.soundEnabled = true;
    sensory.hapticsEnabled = true;
  });

  it('builds complete bilingual text summaries for sharing across pt-BR and en-US', () => {
    const now = new Date('2026-06-15T14:00:00Z');
    const account = createDefaultAccount('Dr. Silva', 'pt-BR');
    const attempts: TestAttempt[] = [
      {
        id: 'att_1',
        accountId: account.accountId,
        testId: 'pvt-vigilance',
        pillar: 'reflex',
        inputProfile: 'pointer',
        rawValue: 245,
        secondaryMetrics: [],
        normalizedScore: 88,
        percentile: 96,
        timestamp: now.toISOString(),
      },
      {
        id: 'att_2',
        accountId: account.accountId,
        testId: 'change-detection',
        pillar: 'memory',
        inputProfile: 'pointer',
        rawValue: 3.8,
        secondaryMetrics: [],
        normalizedScore: 78,
        percentile: 90,
        timestamp: now.toISOString(),
      },
    ];

    const summaryPt = computePeriodSummary(attempts, 'weekly', 'all', 'pt-BR', now);
    const textPt = buildTextSummary(account, summaryPt, ptBR);
    expect(textPt).toContain('NeuroBench · Dr. Silva');
    expect(textPt).toContain('83/100');
    for (const pillar of PILLAR_ORDER) {
      expect(textPt).toContain(ptBR.pillars[pillar]);
    }

    const summaryEn = computePeriodSummary(attempts, 'monthly', 'all', 'en-US', now);
    const textEn = buildTextSummary(account, summaryEn, enUS);
    expect(textEn).toContain('NeuroBench · Dr. Silva');
    expect(textEn).toContain('Monthly');
    for (const pillar of PILLAR_ORDER) {
      expect(textEn).toContain(enUS.pillars[pillar]);
    }
  });

  it('formats raw metrics cleanly without NaN across all 30 tests in both locales', () => {
    for (const id of ALL_TEST_IDS) {
      for (const locale of ['pt-BR', 'en-US'] as const) {
        const normal = formatRawMetric(id, 42.5, locale);
        const zero = formatRawMetric(id, 0, locale);
        const invalid = formatRawMetric(id, Number.NaN, locale);
        expect(normal.length).toBeGreaterThan(0);
        expect(normal).not.toContain('NaN');
        expect(zero).not.toContain('NaN');
        expect(invalid).not.toContain('NaN');
      }
    }
  });
});
