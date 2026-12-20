import { Suspense, useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sensory } from '../core/audio';
import { interpolate } from '../core/i18n';
import type {
  BenchmarkTestModule,
  DeviceProfile,
  InputProfile,
  TestAttempt,
  TestRunResult,
} from '../core/types';
import { useBenchmarkStore } from '../hooks/useBenchmarkStore';

interface ArenaShellProps {
  module: BenchmarkTestModule;
  deviceProfile: DeviceProfile;
  inputProfile: InputProfile;
  onExit: () => void;
  circuitContext?: {
    currentStep: number;
    totalSteps: number;
    onStageComplete: (attempt: TestAttempt) => void;
  };
}

type ArenaPhase = 'intro' | 'active' | 'result';

export function ArenaShell({
  module,
  deviceProfile,
  inputProfile,
  onExit,
  circuitContext,
}: ArenaShellProps) {
  const { activeAccount, dict, locale, summary, toggleSound, recordAttempt } =
    useBenchmarkStore();
  const [phase, setPhase] = useState<ArenaPhase>('intro');
  const [runKey, setRunKey] = useState(0);
  const [liveStat, setLiveStat] = useState<{ label: string; value: string } | null>(null);
  const [lastAttempt, setLastAttempt] = useState<TestAttempt | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const testCopy = dict.tests[module.id];
  const stats = summary.perTest[module.id];
  const GameComponent = module.Component;

  const handleStart = useCallback(() => {
    sensory.click();
    setLiveStat(null);
    setRunKey((k) => k + 1);
    setPhase('active');
  }, []);

  // Keyboard ergonomics on Intro / Result screens (Enter starts / replays; Escape exits)
  useEffect(() => {
    if (phase === 'active') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        sensory.click();
        onExit();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStart, onExit, phase]);

  const handleLiveStat = useCallback((label: string, value: string) => {
    setLiveStat({ label, value });
  }, []);

  const handleComplete = useCallback(
    (result: TestRunResult) => {
      const saved = recordAttempt(
        module.id,
        module.pillar,
        inputProfile,
        result,
        circuitContext ? 'circuit' : 'individual',
      );
      setLastAttempt(saved.attempt);
      setIsNewBest(saved.isNewBest);
      if (circuitContext) {
        circuitContext.onStageComplete(saved.attempt);
      } else {
        setPhase('result');
      }
    },
    [circuitContext, inputProfile, module.id, module.pillar, recordAttempt],
  );

  const stageHeightClass =
    deviceProfile === 'mobile'
      ? 'min-h-[68dvh]'
      : deviceProfile === 'tablet'
        ? 'min-h-[min(520px,68dvh)]'
        : 'min-h-[560px]';

  return (
    <section
      aria-label={testCopy.name}
      className="w-full max-w-5xl mx-auto flex flex-col gap-3.5"
    >
      {/* Minimal Scientific Instrument Top HUD */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label={dict.arena.cancel}
            onClick={() => {
              sensory.click();
              onExit();
            }}
            className="min-h-[40px] min-w-[40px] px-3 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] flex items-center gap-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{dict.arena.cancel}</span>
          </button>

          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] truncate">
              {testCopy.name}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] truncate">
              {dict.pillars[module.pillar]} · {module.citation}
              {circuitContext && (
                <>
                  {' · '}
                  {interpolate(dict.circuit.stepProgress, {
                    current: circuitContext.currentStep,
                    total: circuitContext.totalSteps,
                  })}
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {phase === 'active' && liveStat && (
            <div className="text-right" aria-live="polite">
              <div className="text-[11px] text-[var(--text-secondary)] leading-tight">
                {liveStat.label}
              </div>
              <div className="text-sm sm:text-base font-mono font-semibold text-[var(--accent-primary)] tabular-nums">
                {liveStat.value}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={activeAccount.soundEnabled}
            aria-label={activeAccount.soundEnabled ? dict.arena.soundOn : dict.arena.soundOff}
            className="min-h-[40px] min-w-[40px] rounded-lg bg-[var(--surface-2)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center transition-colors"
          >
            {activeAccount.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Main Arena Stage */}
      <div
        className={`w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] relative overflow-hidden flex flex-col ${stageHeightClass}`}
      >
        {phase === 'intro' && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 text-center max-w-xl mx-auto animate-nb-pop nb-instrument-grid w-full">
            <p className="text-xs text-[var(--text-secondary)] mb-2">
              {dict.pillars[module.pillar]} · {module.citation} · {dict.inputProfiles[inputProfile]}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-balance mb-3">
              {testCopy.name}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-7 max-w-lg">
              {testCopy.instructions}
            </p>

            <div className="w-full max-w-md grid grid-cols-2 divide-x divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] py-4 mb-6 text-left">
              <div className="pr-4">
                <div className="text-xs text-[var(--text-secondary)]">{dict.arena.yourBest}</div>
                <div className="text-xl font-mono font-semibold text-[var(--accent-primary)] tabular-nums mt-0.5">
                  {stats.bestRaw !== null ? module.formatRaw(stats.bestRaw, locale) : '--'}
                </div>
              </div>
              <div className="pl-4">
                <div className="text-xs text-[var(--text-secondary)]">{dict.arena.yourAvg}</div>
                <div className="text-xl font-mono font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                  {stats.averageRaw !== null ? module.formatRaw(stats.averageRaw, locale) : '--'}
                </div>
              </div>
            </div>

            <p className="text-xs text-[var(--text-muted)] mb-6">
              {dict.arena.controlsHint}: {testCopy.controls}
            </p>

            <button
              type="button"
              onClick={handleStart}
              className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] font-semibold text-base transition-colors active:scale-[0.98] whitespace-nowrap"
            >
              {dict.arena.startTest}
            </button>
          </div>
        )}

        {phase === 'active' && (
          <Suspense
            fallback={
              <div
                role="status"
                aria-live="polite"
                className="flex-1 flex items-center justify-center text-sm text-[var(--text-secondary)]"
              >
                {dict.arena.loadingModule}
              </div>
            }
          >
            <div className="flex-1 flex flex-col">
              <GameComponent
                key={runKey}
                deviceProfile={deviceProfile}
                inputProfile={inputProfile}
                onComplete={handleComplete}
                onLiveStat={handleLiveStat}
              />
            </div>
          </Suspense>
        )}

        {phase === 'result' && lastAttempt && (
          <div
            role="region"
            aria-live="polite"
            className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 text-center max-w-xl mx-auto animate-nb-pop w-full"
          >
            {isNewBest && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--state-success)] mb-2">
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>{dict.arena.newRecord}</span>
              </div>
            )}

            <div className="text-xs text-[var(--text-secondary)] mb-1">
              {testCopy.name} · {module.citation}
            </div>
            <div className="text-4xl sm:text-5xl font-mono font-bold text-[var(--text-primary)] tabular-nums mb-2">
              {module.formatRaw(lastAttempt.rawValue, locale)}
            </div>

            <div className="flex items-center justify-center gap-3 text-sm text-[var(--text-secondary)] mb-5">
              <span>
                {dict.arena.normalizedScore}:{' '}
                <strong className="font-mono text-[var(--accent-primary)] tabular-nums">
                  {lastAttempt.normalizedScore}/100
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[var(--text-primary)] tabular-nums">
                {interpolate(dict.arena.topPercent, {
                  value: Math.max(1, 100 - lastAttempt.percentile),
                })}
              </span>
            </div>

            {/* Calibrated Percentile Gauge */}
            <div
              role="progressbar"
              aria-label={dict.arena.estimatedPercentile}
              aria-valuenow={lastAttempt.percentile}
              aria-valuemin={1}
              aria-valuemax={99}
              className="w-full max-w-md mb-6"
            >
              <div className="h-1.5 w-full rounded-full bg-[var(--surface-2)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                  style={{ width: `${Math.max(4, lastAttempt.percentile)}%` }}
                />
              </div>
            </div>

            {lastAttempt.secondaryMetrics.length > 0 && (
              <div className="w-full max-w-md grid grid-cols-2 sm:grid-cols-3 divide-x divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] py-3.5 mb-7 text-left">
                {lastAttempt.secondaryMetrics.map((m, i) => (
                  <div key={m.labelKey} className={i > 0 ? 'pl-4 pr-2' : 'pr-3'}>
                    <div className="text-xs text-[var(--text-secondary)] truncate">
                      {(dict.metrics as Record<string, string>)[m.labelKey] ?? m.labelKey}
                    </div>
                    <div className="text-base font-mono font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleStart}
                className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{dict.arena.playAgain}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sensory.click();
                  onExit();
                }}
                className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--border-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-medium text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>{dict.nav.backToHub}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-[11px] text-[var(--text-muted)] mt-5">
              {dict.arena.percentileDisclaimer}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
