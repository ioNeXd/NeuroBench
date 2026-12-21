import { describe, expect, it } from 'vitest';
import { ALL_TEST_IDS } from '../../core/analytics';
import { getCookie, MAX_SAFE_COOKIE_BYTES, readJsonCookie, setCookie } from '../../core/cookies';
import {
  buildBackupPayload,
  buildPerformanceCookieSnapshot,
  createDefaultAccount,
  parseBackupPayload,
  writeSummaryCookie,
} from '../../core/storage';
import type { AccountVault } from '../../core/types';

describe('Cookie & Backup Storage Layer', () => {
  it('parses encoded cookies and JSON payloads safely from cookie strings', () => {
    const payload = { accountId: 'acc_1', displayName: 'Ana Silva', locale: 'pt-BR' };
    const rawHeader = `other=123; nb_test=${encodeURIComponent(JSON.stringify(payload))}; trailing=ok`;

    expect(getCookie('other', rawHeader)).toBe('123');
    expect(readJsonCookie<typeof payload>('nb_test', rawHeader)).toEqual(payload);
    expect(readJsonCookie('missing', rawHeader)).toBeNull();
  });

  it('handles malformed cookie JSON gracefully without throwing', () => {
    const brokenHeader = 'nb_broken=%7Bnot-valid-json';
    expect(readJsonCookie('nb_broken', brokenHeader)).toBeNull();
  });

  it('rejects oversized cookie payloads exceeding safe 3.5 KB cap', () => {
    const oversized = 'x'.repeat(MAX_SAFE_COOKIE_BYTES + 200);
    expect(setCookie('nb_huge', oversized)).toBe(false);
    expect(setCookie('nb_small', 'ok')).toBe(true);
  });

  it('stores both individual test bests and circuit performance inside cookie under size limit', () => {
    const account = createDefaultAccount('Marina', 'pt-BR');
    const vault: AccountVault = {
      version: 1,
      accountId: account.accountId,
      attempts: ALL_TEST_IDS.map((testId, i) => ({
        id: `att_${i}`,
        accountId: account.accountId,
        testId,
        pillar: 'reflex',
        inputProfile: 'pointer',
        source: i % 2 === 0 ? 'individual' : 'circuit',
        rawValue: 200,
        secondaryMetrics: [],
        normalizedScore: 70 + (i % 25),
        percentile: 85,
        timestamp: '2026-06-15T12:00:00Z',
      })),
      circuits: [
        {
          id: 'cir_1',
          accountId: account.accountId,
          mode: 'standard',
          inputProfile: 'pointer',
          overallIndex: 82,
          pillarScores: {
            reflex: 80,
            motor: 84,
            memory: 79,
            perception: 83,
            logic: 81,
            processing: 85,
          },
          attemptIds: ['att_0', 'att_1'],
          completedAt: '2026-06-15T12:15:00Z',
        },
      ],
    };

    const snap = buildPerformanceCookieSnapshot(account.accountId, vault, 82, 3);
    expect(snap.individualCount).toBe(30);
    expect(snap.circuitCount).toBe(1);
    expect(snap.lastCircuitIndex).toBe(82);
    expect(Object.keys(snap.bestByTest)).toHaveLength(30);
    expect(encodeURIComponent(JSON.stringify(snap)).length).toBeLessThan(MAX_SAFE_COOKIE_BYTES);
    expect(writeSummaryCookie(snap)).toBe(true);
  });

  it('round-trips JSON backups, strips malformed entries, and rejects corrupted backup files', () => {
    const account = createDefaultAccount('Lucas', 'pt-BR');
    const vault: AccountVault = {
      version: 1,
      accountId: account.accountId,
      attempts: [
        {
          id: 'att_1',
          accountId: account.accountId,
          testId: 'visual-reaction',
          pillar: 'reflex',
          inputProfile: 'pointer',
          rawValue: 215,
          secondaryMetrics: [],
          normalizedScore: 81,
          percentile: 92,
          timestamp: '2026-06-15T12:00:00Z',
        },
      ],
      circuits: [],
    };

    const payload = buildBackupPayload(account, vault);
    // Inject one malformed attempt to ensure sanitization strips it cleanly
    const dirtyJson = JSON.stringify({
      ...payload,
      vault: {
        ...payload.vault,
        attempts: [...payload.vault.attempts, { broken: true }],
      },
    });
    const restored = parseBackupPayload(dirtyJson);
    expect(restored).not.toBeNull();
    expect(restored?.account.displayName).toBe('Lucas');
    expect(restored?.vault.attempts).toHaveLength(1);

    expect(parseBackupPayload('{bad json')).toBeNull();
    expect(parseBackupPayload(JSON.stringify({ schema: 'wrong' }))).toBeNull();
  });
});
