import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { computePeriodSummary, computeStreakDays } from '../core/analytics';
import { sensory } from '../core/audio';
import { getDictionary, type LocaleDictionary } from '../core/i18n';
import { evaluateTestScore } from '../core/scoring';
import {
  buildBackupPayload,
  buildPerformanceCookieSnapshot,
  createDefaultAccount,
  generateId,
  getLocalDateKey,
  loadAccountsFromCookies,
  loadAccountVault,
  parseBackupPayload,
  saveAccountsToCookies,
  saveAccountVault,
  writeSummaryCookie,
} from '../core/storage';
import type {
  AccountProfile,
  AccountVault,
  CircuitMode,
  CircuitRun,
  FontMode,
  InputFilter,
  InputProfile,
  LocaleCode,
  PeriodSummary,
  PillarId,
  TestAttempt,
  TestId,
  TestRunResult,
  ThemeId,
  TimeWindow,
} from '../core/types';

interface BenchmarkContextValue {
  accounts: AccountProfile[];
  activeAccount: AccountProfile;
  vault: AccountVault;
  locale: LocaleCode;
  theme: ThemeId;
  fontMode: FontMode;
  dict: LocaleDictionary;
  timeWindow: TimeWindow;
  inputFilter: InputFilter;
  summary: PeriodSummary;
  setTimeWindow: (w: TimeWindow) => void;
  setInputFilter: (f: InputFilter) => void;
  setLocale: (locale: LocaleCode) => void;
  setTheme: (theme: ThemeId) => void;
  setFontMode: (fontMode: FontMode) => void;
  toggleSound: () => void;
  toggleHaptics: () => void;
  updateProfile: (displayName: string, accentColor: string) => void;
  switchAccount: (accountId: string) => void;
  createAccount: (displayName: string) => void;
  recordAttempt: (
    testId: TestId,
    pillar: PillarId,
    inputProfile: InputProfile,
    result: TestRunResult,
    source?: 'individual' | 'circuit',
  ) => { attempt: TestAttempt; isNewBest: boolean };
  recordCircuit: (
    mode: CircuitMode,
    inputProfile: InputProfile,
    overallIndex: number,
    pillarScores: Record<PillarId, number>,
    attemptIds: string[],
  ) => CircuitRun;
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => boolean;
  resetActiveAccountData: () => void;
}

const BenchmarkContext = createContext<BenchmarkContextValue | null>(null);

export function BenchmarkProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadAccountsFromCookies(), []);
  const [accounts, setAccounts] = useState<AccountProfile[]>(initial.accounts);
  const [activeId, setActiveId] = useState<string>(initial.activeAccount.accountId);
  const [vault, setVault] = useState<AccountVault>(() =>
    loadAccountVault(initial.activeAccount.accountId),
  );
  const vaultRef = useRef<AccountVault>(vault);
  vaultRef.current = vault;

  const [timeWindow, setTimeWindow] = useState<TimeWindow>('weekly');
  const [inputFilter, setInputFilter] = useState<InputFilter>('all');

  const activeAccount = useMemo(
    () => accounts.find((a) => a.accountId === activeId) ?? accounts[0],
    [accounts, activeId],
  );

  const locale = activeAccount.locale;
  const theme: ThemeId = activeAccount.theme ?? 'obsidian';
  const fontMode: FontMode = activeAccount.fontMode ?? 'precision';
  const dict = useMemo(() => getDictionary(locale), [locale]);

  // Sync HTML lang, document title, theme tokens, font mode, and sensory engine preferences
  useEffect(() => {
    sensory.soundEnabled = activeAccount.soundEnabled;
    sensory.hapticsEnabled = activeAccount.hapticsEnabled;
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.lang = dict.meta.htmlLang;
      root.dataset.theme = theme;
      root.dataset.font = fontMode;
      root.classList.toggle('dark', theme !== 'clinical');
      document.title = dict.meta.appTitle;

      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        const bgMap: Record<ThemeId, string> = {
          obsidian: '#080B12',
          clinical: '#F4F7FA',
          amber: '#0C0A09',
          'high-contrast': '#000000',
        };
        themeMeta.setAttribute('content', bgMap[theme]);
      }
    }
  }, [activeAccount.soundEnabled, activeAccount.hapticsEnabled, dict, fontMode, theme]);

  const summary = useMemo(
    () => computePeriodSummary(vault.attempts, timeWindow, inputFilter, locale),
    [vault.attempts, timeWindow, inputFilter, locale],
  );

  // Sync compact performance snapshot (individual + circuit metrics) to cookie whenever vault updates
  useEffect(() => {
    const snap = buildPerformanceCookieSnapshot(
      activeAccount.accountId,
      vault,
      summary.overallAverage,
      summary.streakDays,
    );
    writeSummaryCookie(snap);
  }, [activeAccount.accountId, summary.overallAverage, summary.streakDays, vault]);

  const persistAccounts = useCallback((nextAccounts: AccountProfile[], nextActiveId: string) => {
    setAccounts(nextAccounts);
    setActiveId(nextActiveId);
    saveAccountsToCookies(nextAccounts, nextActiveId);
  }, []);

  const mutateActiveAccount = useCallback(
    (updater: (acc: AccountProfile) => AccountProfile) => {
      setAccounts((prev) => {
        const next = prev.map((a) => (a.accountId === activeAccount.accountId ? updater(a) : a));
        saveAccountsToCookies(next, activeAccount.accountId);
        return next;
      });
    },
    [activeAccount.accountId],
  );

  const setLocale = useCallback(
    (nextLocale: LocaleCode) => {
      mutateActiveAccount((acc) => ({ ...acc, locale: nextLocale }));
    },
    [mutateActiveAccount],
  );

  const setTheme = useCallback(
    (nextTheme: ThemeId) => {
      mutateActiveAccount((acc) => ({ ...acc, theme: nextTheme }));
    },
    [mutateActiveAccount],
  );

  const setFontMode = useCallback(
    (nextFontMode: FontMode) => {
      mutateActiveAccount((acc) => ({ ...acc, fontMode: nextFontMode }));
    },
    [mutateActiveAccount],
  );

  const toggleSound = useCallback(() => {
    mutateActiveAccount((acc) => {
      const nextSound = !acc.soundEnabled;
      sensory.soundEnabled = nextSound;
      if (nextSound) sensory.click();
      return { ...acc, soundEnabled: nextSound };
    });
  }, [mutateActiveAccount]);

  const toggleHaptics = useCallback(() => {
    mutateActiveAccount((acc) => {
      const nextHaptics = !acc.hapticsEnabled;
      sensory.hapticsEnabled = nextHaptics;
      if (nextHaptics) sensory.vibrate(14);
      return { ...acc, hapticsEnabled: nextHaptics };
    });
  }, [mutateActiveAccount]);

  const updateProfile = useCallback(
    (displayName: string, accentColor: string) => {
      const clean = displayName.trim().slice(0, 28);
      if (!clean) return;
      mutateActiveAccount((acc) => ({ ...acc, displayName: clean, accentColor }));
    },
    [mutateActiveAccount],
  );

  const switchAccount = useCallback(
    (nextId: string) => {
      if (!accounts.some((a) => a.accountId === nextId)) return;
      saveAccountsToCookies(accounts, nextId);
      setActiveId(nextId);
      const loaded = loadAccountVault(nextId);
      vaultRef.current = loaded;
      setVault(loaded);
    },
    [accounts],
  );

  const createAccount = useCallback(
    (displayName: string) => {
      const created = createDefaultAccount(displayName, locale);
      const nextList = [created, ...accounts].slice(0, 6);
      persistAccounts(nextList, created.accountId);
      const freshVault: AccountVault = {
        version: 1,
        accountId: created.accountId,
        attempts: [],
        circuits: [],
      };
      saveAccountVault(freshVault);
      vaultRef.current = freshVault;
      setVault(freshVault);
    },
    [accounts, locale, persistAccounts],
  );

  const recordAttempt = useCallback(
    (
      testId: TestId,
      pillar: PillarId,
      inputProfile: InputProfile,
      result: TestRunResult,
      source: 'individual' | 'circuit' = 'individual',
    ): { attempt: TestAttempt; isNewBest: boolean } => {
      const currentVault = vaultRef.current;
      const evaluated = evaluateTestScore(testId, result.rawValue);
      const attempt: TestAttempt = {
        id: generateId('att'),
        accountId: activeAccount.accountId,
        testId,
        pillar,
        inputProfile,
        source,
        rawValue: result.rawValue,
        secondaryMetrics: result.secondaryMetrics,
        normalizedScore: evaluated.normalizedScore,
        percentile: evaluated.percentile,
        timestamp: new Date().toISOString(),
      };

      const prevBestScore = currentVault.attempts
        .filter((a) => a.testId === testId)
        .reduce((max, a) => Math.max(max, a.normalizedScore), -1);
      const isNewBest = prevBestScore >= 0 && evaluated.normalizedScore > prevBestScore;

      const nextAttempts = [...currentVault.attempts, attempt];
      const nextVault: AccountVault = {
        ...currentVault,
        attempts: nextAttempts,
      };
      vaultRef.current = nextVault;
      saveAccountVault(nextVault);
      setVault(nextVault);

      const newStreak = computeStreakDays(nextAttempts);
      const periodAvg = computePeriodSummary(nextAttempts, timeWindow, 'all', locale).overallAverage;
      const todayKey = getLocalDateKey();
      mutateActiveAccount((acc) => ({
        ...acc,
        lastActiveDate: todayKey,
        streakDays: newStreak,
        cachedOverallAvg: periodAvg,
      }));
      writeSummaryCookie(
        buildPerformanceCookieSnapshot(activeAccount.accountId, nextVault, periodAvg, newStreak),
      );

      if (isNewBest) {
        sensory.recordFanfare();
      } else {
        sensory.levelUp();
      }

      return { attempt, isNewBest };
    },
    [activeAccount.accountId, locale, mutateActiveAccount, timeWindow],
  );

  const recordCircuit = useCallback(
    (
      mode: CircuitMode,
      inputProfile: InputProfile,
      overallIndex: number,
      pillarScores: Record<PillarId, number>,
      attemptIds: string[],
    ): CircuitRun => {
      const currentVault = vaultRef.current;
      const run: CircuitRun = {
        id: generateId('cir'),
        accountId: activeAccount.accountId,
        mode,
        inputProfile,
        overallIndex,
        pillarScores,
        attemptIds,
        completedAt: new Date().toISOString(),
      };
      const nextVault: AccountVault = {
        ...currentVault,
        circuits: [...currentVault.circuits, run],
      };
      vaultRef.current = nextVault;
      saveAccountVault(nextVault);
      setVault(nextVault);

      const newStreak = computeStreakDays(nextVault.attempts);
      const periodAvg = computePeriodSummary(nextVault.attempts, timeWindow, 'all', locale).overallAverage;
      writeSummaryCookie(
        buildPerformanceCookieSnapshot(activeAccount.accountId, nextVault, periodAvg, newStreak),
      );
      sensory.recordFanfare();
      return run;
    },
    [activeAccount.accountId, locale, timeWindow],
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(buildBackupPayload(activeAccount, vaultRef.current), null, 2);
  }, [activeAccount]);

  const importBackupJson = useCallback(
    (raw: string): boolean => {
      const parsed = parseBackupPayload(raw);
      if (!parsed) return false;
      const importedAccount: AccountProfile = {
        ...parsed.account,
        accountId: activeAccount.accountId,
      };
      const importedVault: AccountVault = {
        ...parsed.vault,
        accountId: activeAccount.accountId,
      };
      saveAccountVault(importedVault);
      vaultRef.current = importedVault;
      setVault(importedVault);
      mutateActiveAccount(() => importedAccount);
      return true;
    },
    [activeAccount.accountId, mutateActiveAccount],
  );

  const resetActiveAccountData = useCallback(() => {
    const empty: AccountVault = {
      version: 1,
      accountId: activeAccount.accountId,
      attempts: [],
      circuits: [],
    };
    saveAccountVault(empty);
    vaultRef.current = empty;
    setVault(empty);
    writeSummaryCookie(
      buildPerformanceCookieSnapshot(activeAccount.accountId, empty, null, 0),
    );
    mutateActiveAccount((acc) => ({
      ...acc,
      streakDays: 0,
      cachedOverallAvg: null,
    }));
  }, [activeAccount.accountId, mutateActiveAccount]);

  const value: BenchmarkContextValue = {
    accounts,
    activeAccount,
    vault,
    locale,
    theme,
    fontMode,
    dict,
    timeWindow,
    inputFilter,
    summary,
    setTimeWindow,
    setInputFilter,
    setLocale,
    setTheme,
    setFontMode,
    toggleSound,
    toggleHaptics,
    updateProfile,
    switchAccount,
    createAccount,
    recordAttempt,
    recordCircuit,
    exportBackupJson,
    importBackupJson,
    resetActiveAccountData,
  };

  return <BenchmarkContext.Provider value={value}>{children}</BenchmarkContext.Provider>;
}

export function useBenchmarkStore(): BenchmarkContextValue {
  const ctx = useContext(BenchmarkContext);
  if (!ctx) {
    throw new Error('useBenchmarkStore must be used inside BenchmarkProvider');
  }
  return ctx;
}
