import { useMemo, useState } from 'react';
import { EvolutionChart } from '../components/EvolutionChart';
import { computePeriodSummary } from '../core/analytics';
import { sensory } from '../core/audio';
import { interpolate } from '../core/i18n';
import type { InputFilter, TestId, TimeWindow } from '../core/types';
import { useBenchmarkStore } from '../hooks/useBenchmarkStore';
import { TEST_BY_ID, TEST_REGISTRY } from '../tests/registry';

const WINDOWS: TimeWindow[] = ['daily', 'weekly', 'monthly', 'annual'];
const INPUT_FILTERS: InputFilter[] = ['all', 'pointer', 'touch'];

export function EvolutionView() {
  const {
    dict,
    locale,
    vault,
    timeWindow,
    inputFilter,
    setTimeWindow,
    setInputFilter,
  } = useBenchmarkStore();
  const [selectedTest, setSelectedTest] = useState<'all' | TestId>('all');

  const filteredAttempts = useMemo(() => {
    return vault.attempts.filter((a) => {
      if (inputFilter !== 'all' && a.inputProfile !== inputFilter) return false;
      if (selectedTest !== 'all' && a.testId !== selectedTest) return false;
      return true;
    });
  }, [inputFilter, selectedTest, vault.attempts]);

  const scopedSummary = useMemo(
    () => computePeriodSummary(filteredAttempts, timeWindow, 'all', locale),
    [filteredAttempts, locale, timeWindow],
  );

  const recentList = useMemo(
    () => [...filteredAttempts].reverse().slice(0, 60),
    [filteredAttempts],
  );

  const recentCircuits = useMemo(
    () =>
      [...vault.circuits]
        .filter((c) => inputFilter === 'all' || c.inputProfile === inputFilter)
        .reverse()
        .slice(0, 12),
    [inputFilter, vault.circuits],
  );

  const bestIndex = useMemo(() => {
    if (filteredAttempts.length === 0) return null;
    return filteredAttempts.reduce((m, a) => Math.max(m, a.normalizedScore), 0);
  }, [filteredAttempts]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {dict.evolution.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
            {dict.evolution.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label={dict.hub.evolutionTitle}
            className="inline-flex p-1 rounded-lg bg-[var(--surface-1)] border border-[var(--border-subtle)]"
          >
            {WINDOWS.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={timeWindow === w}
                onClick={() => {
                  sensory.click();
                  setTimeWindow(w);
                }}
                className={`px-3 py-1.5 min-h-[36px] rounded-md text-xs font-medium whitespace-nowrap ${
                  timeWindow === w
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {dict.windows[w]}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label={dict.evolution.inputCol}
            className="inline-flex p-1 rounded-lg bg-[var(--surface-1)] border border-[var(--border-subtle)]"
          >
            {INPUT_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={inputFilter === f}
                onClick={() => {
                  sensory.click();
                  setInputFilter(f);
                }}
                className={`px-2.5 py-1.5 min-h-[36px] rounded-md text-xs font-medium whitespace-nowrap ${
                  inputFilter === f
                    ? 'bg-[var(--surface-2)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {dict.inputProfiles[f]}
              </button>
            ))}
          </div>

          <select
            aria-label={dict.evolution.selectTest}
            value={selectedTest}
            onChange={(e) => setSelectedTest(e.target.value as 'all' | TestId)}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[var(--surface-1)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--text-primary)]"
          >
            <option value="all">{dict.evolution.allTestsOverview}</option>
            {TEST_REGISTRY.map((t) => (
              <option key={t.id} value={t.id}>
                {dict.tests[t.id].name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
          <div className="text-xs text-[var(--text-secondary)]">{dict.evolution.totalSessions}</div>
          <div className="text-3xl font-mono font-bold text-[var(--text-primary)] tabular-nums mt-1">
            {scopedSummary.totalAttempts}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
          <div className="text-xs text-[var(--text-secondary)]">{dict.evolution.averageIndex}</div>
          <div className="text-3xl font-mono font-bold text-[var(--accent-primary)] tabular-nums mt-1">
            {scopedSummary.overallAverage !== null ? `${scopedSummary.overallAverage}/100` : '--'}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
          <div className="text-xs text-[var(--text-secondary)]">{dict.evolution.bestIndex}</div>
          <div className="text-3xl font-mono font-bold text-[var(--state-success)] tabular-nums mt-1">
            {bestIndex !== null ? `${bestIndex}/100` : '--'}
          </div>
        </div>
      </div>

      {/* Evolution Line Chart */}
      <section className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
            {dict.hub.evolutionTitle} · {dict.windows[timeWindow]}
          </h2>
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            {selectedTest === 'all'
              ? dict.evolution.allTestsOverview
              : dict.tests[selectedTest].name}
          </span>
        </div>
        <EvolutionChart
          points={scopedSummary.timeline}
          emptyMessage={dict.evolution.noAttemptsInWindow}
          height={230}
        />
      </section>

      {/* Session Log Table */}
      <section className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
        <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">
          {dict.evolution.recentHistory}
        </h2>

        {recentList.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">{dict.evolution.noAttemptsInWindow}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                  <th scope="col" className="py-2.5 pr-4 font-medium">{dict.evolution.dateCol}</th>
                  <th scope="col" className="py-2.5 pr-4 font-medium">{dict.evolution.testCol}</th>
                  <th scope="col" className="py-2.5 pr-4 font-medium hidden sm:table-cell">
                    {dict.evolution.inputCol}
                  </th>
                  <th scope="col" className="py-2.5 pr-4 font-medium">{dict.evolution.resultCol}</th>
                  <th scope="col" className="py-2.5 pr-4 font-medium">{dict.evolution.indexCol}</th>
                  <th scope="col" className="py-2.5 font-medium hidden md:table-cell">
                    {dict.evolution.percentileCol}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]/70">
                {recentList.map((att) => {
                  const mod = TEST_BY_ID[att.testId];
                  return (
                    <tr key={att.id} className="hover:bg-[var(--surface-2)]/60">
                      <td className="py-3 pr-4 font-mono text-xs text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                        {new Date(att.timestamp).toLocaleDateString(dict.meta.htmlLang)}{' '}
                        {new Date(att.timestamp).toLocaleTimeString(dict.meta.htmlLang, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[var(--text-primary)] whitespace-nowrap">
                        <span>{dict.tests[att.testId]?.name ?? att.testId}</span>
                        {att.source === 'circuit' && (
                          <span className="text-xs text-[var(--accent-primary)] ml-2">
                            · {dict.nav.circuit}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs text-[var(--text-secondary)] hidden sm:table-cell whitespace-nowrap">
                        {dict.inputProfiles[att.inputProfile]}
                      </td>
                      <td className="py-3 pr-4 font-mono text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                        {mod ? mod.formatRaw(att.rawValue, locale) : att.rawValue}
                      </td>
                      <td className="py-3 pr-4 font-mono font-semibold text-[var(--accent-primary)] tabular-nums whitespace-nowrap">
                        {att.normalizedScore}/100
                      </td>
                      <td className="py-3 font-mono text-xs text-[var(--text-secondary)] tabular-nums hidden md:table-cell whitespace-nowrap">
                        {interpolate(dict.arena.topPercent, {
                          value: Math.max(1, 100 - att.percentile),
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Completed Circuits Log */}
      {recentCircuits.length > 0 && (
        <section className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">
            {dict.circuit.recentCircuits}
          </h2>
          <div className="divide-y divide-[var(--border-subtle)]/70">
            {recentCircuits.map((run) => (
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
                <div className="font-mono text-base font-bold text-[var(--accent-primary)] tabular-nums">
                  {run.overallIndex}/100
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
