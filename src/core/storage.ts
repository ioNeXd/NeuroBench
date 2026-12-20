import { readJsonCookie, writeJsonCookie } from './cookies';
import { detectBrowserLocale } from './i18n';
import type { AccountProfile, AccountVault, CircuitRun, LocaleCode, TestAttempt } from './types';

export const COOKIE_ACTIVE_ACCOUNT = 'nb_active_account';
export const COOKIE_ACCOUNTS_INDEX = 'nb_accounts_v1';
export const COOKIE_SUMMARY_CACHE = 'nb_summary_v1';
const MIRROR_ACCOUNTS_KEY = 'nb_accounts_mirror_v1';
const MIRROR_ACTIVE_KEY = 'nb_active_account_mirror_v1';
const MIRROR_SUMMARY_KEY = 'nb_summary_mirror_v1';
const VAULT_PREFIX = 'nb_vault_v1_';
const MAX_ATTEMPTS_PER_ACCOUNT = 2000;
const MAX_CIRCUITS_PER_ACCOUNT = 120;

export const ACCOUNT_ACCENTS = [
  '#06B6D4',
  '#10B981',
  '#F59E0B',
  '#38BDF8',
  '#A78BFA',
  '#F43F5E',
];

export interface CookieSummarySnapshot {
  accountId: string;
  overallAvg: number | null;
  streakDays: number;
  individualCount: number;
  circuitCount: number;
  lastCircuitIndex: number | null;
  bestByTest: Record<string, number>;
  updatedAt: string;
}

export interface BackupPayload {
  schema: 'neurobench-backup-v1';
  exportedAt: string;
  account: AccountProfile;
  vault: AccountVault;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function createDefaultAccount(
  displayName?: string,
  locale: LocaleCode = detectBrowserLocale(),
): AccountProfile {
  const today = getLocalDateKey();
  const defaultName = displayName?.trim() || (locale === 'pt-BR' ? 'Explorador' : 'Explorer');
  const accentColor = ACCOUNT_ACCENTS[Math.floor(Math.random() * ACCOUNT_ACCENTS.length)];
  return {
    accountId: generateId('acc'),
    displayName: defaultName,
    accentColor,
    locale,
    theme: 'obsidian',
    fontMode: 'precision',
    soundEnabled: true,
    hapticsEnabled: true,
    createdAt: new Date().toISOString(),
    lastActiveDate: today,
    streakDays: 0,
    cachedOverallAvg: null,
  };
}

function getStorageSafe(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readMirrorJson<T>(key: string): T | null {
  const storage = getStorageSafe();
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeMirrorJson<T>(key: string, payload: T): void {
  const storage = getStorageSafe();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAccountsFromCookies(): {
  accounts: AccountProfile[];
  activeAccount: AccountProfile;
} {
  const fromCookie = readJsonCookie<AccountProfile[]>(COOKIE_ACCOUNTS_INDEX);
  const fromMirror = readMirrorJson<AccountProfile[]>(MIRROR_ACCOUNTS_KEY);
  const storedList =
    Array.isArray(fromCookie) && fromCookie.length > 0 ? fromCookie : fromMirror;

  const validList = Array.isArray(storedList)
    ? storedList.filter((a) => a && typeof a.accountId === 'string' && typeof a.displayName === 'string')
    : [];

  if (validList.length === 0) {
    const initial = createDefaultAccount();
    saveAccountsToCookies([initial], initial.accountId);
    return { accounts: [initial], activeAccount: initial };
  }

  const activeId =
    readJsonCookie<string>(COOKIE_ACTIVE_ACCOUNT) ??
    readMirrorJson<string>(MIRROR_ACTIVE_KEY);
  const activeAccount =
    validList.find((a) => a.accountId === activeId) ?? validList[0];

  // Re-sync cookie + mirror so both stay aligned
  saveAccountsToCookies(validList, activeAccount.accountId);
  return { accounts: validList, activeAccount };
}

export function saveAccountsToCookies(
  accounts: AccountProfile[],
  activeAccountId: string,
): void {
  // Keep up to 6 compact local accounts so cookie always stays well under 3.5 KB
  const trimmed = accounts.slice(0, 6);
  writeJsonCookie(COOKIE_ACCOUNTS_INDEX, trimmed);
  writeJsonCookie(COOKIE_ACTIVE_ACCOUNT, activeAccountId);
  writeMirrorJson(MIRROR_ACCOUNTS_KEY, trimmed);
  writeMirrorJson(MIRROR_ACTIVE_KEY, activeAccountId);
}

export function buildPerformanceCookieSnapshot(
  accountId: string,
  vault: AccountVault,
  overallAvg: number | null,
  streakDays: number,
): CookieSummarySnapshot {
  const bestByTest: Record<string, number> = {};
  for (const att of vault.attempts) {
    const prev = bestByTest[att.testId];
    if (prev === undefined || att.normalizedScore > prev) {
      bestByTest[att.testId] = att.normalizedScore;
    }
  }
  const lastCircuit =
    vault.circuits.length > 0 ? vault.circuits[vault.circuits.length - 1] : null;
  return {
    accountId,
    overallAvg,
    streakDays,
    individualCount: vault.attempts.length,
    circuitCount: vault.circuits.length,
    lastCircuitIndex: lastCircuit ? lastCircuit.overallIndex : null,
    bestByTest,
    updatedAt: new Date().toISOString(),
  };
}

export function writeSummaryCookie(snapshot: CookieSummarySnapshot): boolean {
  writeMirrorJson(MIRROR_SUMMARY_KEY, snapshot);
  return writeJsonCookie(COOKIE_SUMMARY_CACHE, snapshot);
}

export function readSummaryCookie(): CookieSummarySnapshot | null {
  return (
    readJsonCookie<CookieSummarySnapshot>(COOKIE_SUMMARY_CACHE) ??
    readMirrorJson<CookieSummarySnapshot>(MIRROR_SUMMARY_KEY)
  );
}

export function loadAccountVault(accountId: string): AccountVault {
  const empty: AccountVault = {
    version: 1,
    accountId,
    attempts: [],
    circuits: [],
  };
  const storage = getStorageSafe();
  if (!storage) return empty;
  try {
    const raw = storage.getItem(`${VAULT_PREFIX}${accountId}`);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<AccountVault>;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.attempts)) {
      return empty;
    }
    return {
      version: 1,
      accountId,
      attempts: parsed.attempts.slice(-MAX_ATTEMPTS_PER_ACCOUNT),
      circuits: Array.isArray(parsed.circuits)
        ? parsed.circuits.slice(-MAX_CIRCUITS_PER_ACCOUNT)
        : [],
    };
  } catch {
    return empty;
  }
}

export function saveAccountVault(vault: AccountVault): void {
  const storage = getStorageSafe();
  if (!storage) return;
  const trimmed: AccountVault = {
    version: 1,
    accountId: vault.accountId,
    attempts: vault.attempts.slice(-MAX_ATTEMPTS_PER_ACCOUNT),
    circuits: vault.circuits.slice(-MAX_CIRCUITS_PER_ACCOUNT),
  };
  try {
    storage.setItem(`${VAULT_PREFIX}${vault.accountId}`, JSON.stringify(trimmed));
  } catch {
    // Graceful quota fallback: keep most recent 500 attempts
    try {
      const compact: AccountVault = {
        ...trimmed,
        attempts: trimmed.attempts.slice(-500),
      };
      storage.setItem(`${VAULT_PREFIX}${vault.accountId}`, JSON.stringify(compact));
    } catch {
      // Ignore storage quota error without crashing gameplay
    }
  }
}

export function buildBackupPayload(
  account: AccountProfile,
  vault: AccountVault,
): BackupPayload {
  return {
    schema: 'neurobench-backup-v1',
    exportedAt: new Date().toISOString(),
    account,
    vault,
  };
}

export function parseBackupPayload(rawJson: string): BackupPayload | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
    if (
      !parsed ||
      parsed.schema !== 'neurobench-backup-v1' ||
      !parsed.account ||
      !parsed.vault ||
      typeof parsed.account.displayName !== 'string' ||
      !Array.isArray(parsed.vault.attempts)
    ) {
      return null;
    }
    const sanitizedAttempts: TestAttempt[] = parsed.vault.attempts.filter(
      (a): a is TestAttempt =>
        Boolean(
          a &&
            typeof a.testId === 'string' &&
            typeof a.normalizedScore === 'number' &&
            typeof a.timestamp === 'string',
        ),
    );
    const sanitizedCircuits: CircuitRun[] = Array.isArray(parsed.vault.circuits)
      ? parsed.vault.circuits.filter(
          (c): c is CircuitRun =>
            Boolean(c && typeof c.id === 'string' && typeof c.overallIndex === 'number'),
        )
      : [];

    return {
      schema: 'neurobench-backup-v1',
      exportedAt: parsed.exportedAt ?? new Date().toISOString(),
      account: {
        ...createDefaultAccount(parsed.account.displayName, parsed.account.locale ?? 'pt-BR'),
        ...parsed.account,
      },
      vault: {
        version: 1,
        accountId: parsed.account.accountId,
        attempts: sanitizedAttempts.slice(-MAX_ATTEMPTS_PER_ACCOUNT),
        circuits: sanitizedCircuits.slice(-MAX_CIRCUITS_PER_ACCOUNT),
      },
    };
  } catch {
    return null;
  }
}
