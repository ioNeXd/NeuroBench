import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Flame,
  RotateCcw,
} from 'lucide-react';
import { ArenaShell } from '../components/ArenaShell';
import { RadarChart } from '../components/RadarChart';
import { sensory } from '../core/audio';
import { buildTextSummary, downloadShareableCard } from '../core/cardGenerator';
import { interpolate } from '../core/i18n';
import {
  PILLAR_ORDER,
  type BenchmarkTestModule,
  type CircuitMode,
  type DeviceProfile,
  type InputProfile,
  type PeriodSummary,
  type PillarId,
  type TestAttempt,
} from '../core/types';
import { useBenchmarkStore } from '../hooks/useBenchmarkStore';
import { getStandardCircuitTests, TEST_REGISTRY } from '../tests/registry';

interface CircuitViewProps {
  deviceProfile: DeviceProfile;
  inputProfile: InputProfile;
  onActiveChange: (isActive: boolean) => void;
}

type CircuitPhase = 'select' | 'playing' | 'transition' | 'report';

export function CircuitView({
  deviceProfile,
  inputProfile,
  onActiveChange,
}: CircuitViewProps) {
  const { activeAccount, dict, locale, vault, recordCircuit } = useBenchmarkStore();

  const [phase, setPhase] = useState<CircuitPhase>('select');
  const [mode, setMode] = useState<CircuitMode>('standard');
  const [queue, setQueue] = useState<BenchmarkTestModule[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [completedAttempts, setCompletedAttempts] = useState<TestAttempt[]>([]);
  const [countdown, setCountdown] = useState(3);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    onActiveChange(phase === 'playing' || phase === 'transition');
    return () => onActiveChange(false);
  }, [onActiveChange, phase]);

  const startCircuit = (selectedMode: CircuitMode) => {
    sensory.click();
    const list =
      selectedMode === 'standard' ? getStandardCircuitTests() : [...TEST_REGISTRY];
    setMode(selectedMode);
    setQueue(list);
    setStepIndex(0);
    setCompletedAttempts([]);
    setPhase('playing');
  };

  const computeCircuitScores = useCallback((attempts: TestAttempt[]) => {
    const pillarScores = {} as Record<PillarId, number>;
    const activeScores: number[] = [];
    for (const p of PILLAR_ORDER) {
      const pAttempts = attempts.filter((a) => a.pillar === p);
      if (pAttempts.length > 0) {
        const avg = Math.round(
          pAttempts.reduce((s, a) => s + a.normalizedScore, 0) / pAttempts.length,
        );
        pillarScores[p] = avg;
        activeScores.push(avg);
      } else {
        pillarScores[p] = 0;
      }
    }
    const overall =
      activeScores.length > 0
        ? Math.round(activeScores.reduce((s, n) => s + n, 0) / activeScores.length)
        : 0;
    return { overall, pillarScores };
  }, []);

  const handleStageComplete = useCallback(
    (attempt: TestAttempt) => {
      const nextCompleted = [...completedAttempts, attempt];
      setCompletedAttempts(nextCompleted);

      if (stepIndex + 1 >= queue.length) {
        const { overall, pillarScores } = computeCircuitScores(nextCompleted);
        recordCircuit(
          mode,
          inputProfile,
          overall,
          pillarScores,
          nextCompleted.map((a) => a.id),
        );
        setPhase('report');
      } else {
        setCountdown(3);
        setPhase('transition');
      }
    },
    [
      completedAttempts,
      computeCircuitScores,
      inputProfile,
      mode,
      queue.length,
      recordCircuit,
      stepIndex,
    ],
  );

  useEffect(() => {
    if (phase !== 'transition') return;
    if (countdown <= 0) {
      setStepIndex((i) => i + 1);
      setPhase('playing');
      return;
    }
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [countdown, phase]);

  const reportStats = useMemo(
    () => computeCircuitScores(completedAttempts),
    [completedAttempts, computeCircuitScores],
  );

  const syntheticSummary = useMemo<PeriodSummary>(() => {
    const pillarAverages = {} as Record<PillarId, number | null>;
    const prevNull = {} as Record<PillarId, number | null>;
    for (const p of PILLAR_ORDER) {
      pillarAverages[p] = reportStats.pillarScores[p] || null;
      prevNull[p] = null;
    }
    return {
      window: 'daily',
      totalAttempts: completedAttempts.length,
      activeTestsCount: completedAttempts.length,
      overallAverage: reportStats.overall,
      previousOverallAverage: null,
      deltaOverall: null,
      pillarAverages,
      previousPillarAverages: prevNull,
      timeline: [],
      perTest: {} as PeriodSummary['perTest'],
      streakDays: activeAccount.streakDays,
      bestPillar: null,
    };
  }, [activeAccount.streakDays, completedAttempts.length, reportStats]);

  if (phase === 'playing' && queue[stepIndex]) {
    return (
      <ArenaShell
        key={queue[stepIndex].id}
        module={queue[stepIndex]}
        deviceProfile={deviceProfile}
        inputProfile={inputProfile}
        onExit={() => setPhase('select')}
        circuitContext={{
          currentStep: stepIndex + 1,
          totalSteps: queue.length,
          onStageComplete: handleStageComplete,
        }}
      />
    );
  }

  if (phase === 'transition') {
    const last = completedAttempts[completedAttempts.length - 1];
    const nextMod = queue[stepIndex + 1];
    return (
      <section
        aria-live="polite"
        className="max-w-xl mx-auto p-6 sm:p-10 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] text-center flex flex-col items-center gap-5 animate-nb-pop"
      >
        <div className="text-xs font-mono text-[var(--state-success)]">
          {dict.circuit.stageComplete} · {stepIndex + 1}/{queue.length}
        </div>
        {last && (
          <div>
            <div className="text-sm text-[var(--text-secondary)]">
              {dict.tests[last.testId].name}
            </div>
            <div className="text-4xl font-mono font-bold text-[var(--accent-primary)] tabular-nums mt-1">
              {last.normalizedScore}/100
            </div>
          </div>
        )}

        <div
          role="progressbar"
          aria-valuenow={stepIndex + 1}
          aria-valuemin={0}
          aria-valuemax={queue.length}
          className="w-full h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden"
        >
          <div
            className="h-full bg-[var(--accent-primary)] transition-all duration-300"
            style={{ width: `${((stepIndex + 1) / queue.length) * 100}%` }}
          />
        </div>

        {nextMod && (
          <div className="text-sm text-[var(--text-secondary)]">
            {interpolate(dict.circuit.nextStageIn, { seconds: countdown })}:{' '}
            <strong className="text-[var(--text-primary)]">{dict.tests[nextMod.id].name}</strong>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              sensory.click();
              setStepIndex((i) => i + 1);
              setPhase('playing');
            }}
            className="min-h-[46px] px-6 py-2.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] font-semibold text-sm flex items-center gap-2 whitespace-nowrap"
          >
            <span>{dict.circuit.continueNow}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setPhase('select')}
            className="min-h-[46px] px-4 py-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-sm whitespace-nowrap"
          >
            {dict.circuit.abortCircuit}
          </button>
        </div>
      </section>
    );
  }

  if (phase === 'report') {
    const radarVals = {} as Record<PillarId, number | null>;
    for (const p of PILLAR_ORDER) {
      radarVals[p] = reportStats.pillarScores[p] || null;
    }

    return (
      <section
        aria-label={dict.circuit.reportTitle}
        className="max-w-4xl mx-auto flex flex-col gap-6 animate-nb-pop"
      >
        <div className="p-6 sm:p-8 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <p className="text-xs text-[var(--text-secondary)] mb-1">{dict.circuit.reportTitle}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              {activeAccount.displayName}
            </h1>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-6xl font-mono font-bold text-[var(--accent-primary)] tabular-nums">
                {reportStats.overall}
              </span>
              <span className="text-base font-mono text-[var(--text-muted)]">/ 100</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {dict.circuit.overallIndex}
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sensory.click();
                  downloadShareableCard(activeAccount, syntheticSummary, dict);
                }}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-sm font-semibold flex items-center gap-2 whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{dict.circuit.downloadCard}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  const text = buildTextSummary(activeAccount, syntheticSummary, dict);
                  try {
                    await navigator.clipboard.writeText(text);
                    setCopied(true);
                    sensory.hit(2);
                    window.setTimeout(() => setCopied(false), 2000);
                  } catch {
                    // Clipboard unavailable
                  }
                }}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] text-sm font-medium flex items-center gap-2 whitespace-nowrap"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-[var(--state-success)]" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{copied ? dict.circuit.copied : dict.circuit.copySummary}</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('select')}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-sm font-medium flex items-center gap-2 whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{dict.circuit.restartCircuit}</span>
              </button>
            </div>
          </div>

          <RadarChart
            values={radarVals}
            labels={dict.pillars}
            size={280}
            title={dict.circuit.reportTitle}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {completedAttempts.map((att) => {
            const mod = TEST_REGISTRY.find((m) => m.id === att.testId);
            return (
              <div
                key={att.id}
                className="p-4 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs text-[var(--text-secondary)] truncate">
                    {dict.pillars[att.pillar]}
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {dict.tests[att.testId].name}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-mono font-bold text-[var(--accent-primary)] tabular-nums">
                    {att.normalizedScore}/100
                  </div>
                  <div className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">
                    {mod ? mod.formatRaw(att.rawValue, locale) : att.rawValue}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          {dict.circuit.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
          {dict.circuit.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--accent-primary)] flex flex-col justify-between gap-5">
          <div>
            <div className="text-xs font-mono text-[var(--accent-primary)] mb-2">
              {dict.circuit.standardMeta}
            </div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {dict.circuit.standardTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
              {dict.circuit.standardDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => startCircuit('standard')}
            className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span>{dict.circuit.startStandard}</span>
          </button>
        </div>

        <div className="p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col justify-between gap-5">
          <div>
            <div className="text-xs font-mono text-[var(--text-secondary)] mb-2">
              {dict.circuit.completeMeta}
            </div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {dict.circuit.completeTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
              {dict.circuit.completeDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => startCircuit('complete')}
            className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--border-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>{dict.circuit.startComplete}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Recent Circuits */}
      <section className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
        <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">
          {dict.circuit.recentCircuits}
        </h2>
        {vault.circuits.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">{dict.circuit.noCircuitsYet}</p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {[...vault.circuits].reverse().slice(0, 8).map((run) => (
              <div
                key={run.id}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <div className="font-medium text-[var(--text-primary)]">
                    {run.mode === 'standard'
                      ? dict.circuit.standardTitle
                      : dict.circuit.completeTitle}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {new Date(run.completedAt).toLocaleString(dict.meta.htmlLang)} ·{' '}
                    {dict.inputProfiles[run.inputProfile]}
                  </div>
                </div>
                <div className="font-mono text-lg font-bold text-[var(--accent-primary)] tabular-nums">
                  {run.overallIndex}/100
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
