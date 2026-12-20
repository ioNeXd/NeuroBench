import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Download,
  Flame,
  Play,
  Search,
  X,
} from 'lucide-react';
import { EvolutionChart } from '../components/EvolutionChart';
import { RadarChart } from '../components/RadarChart';
import { sensory } from '../core/audio';
import { downloadShareableCard } from '../core/cardGenerator';
import {
  PILLAR_ORDER,
  type DeviceProfile,
  type InputFilter,
  type PillarId,
  type TestId,
  type TimeWindow,
} from '../core/types';
import { useBenchmarkStore } from '../hooks/useBenchmarkStore';
import { preloadTestModule, TEST_REGISTRY } from '../tests/registry';

interface HubViewProps {
  deviceProfile: DeviceProfile;
  onStartTest: (testId: TestId) => void;
  onOpenCircuit: () => void;
}

const TIME_WINDOWS: TimeWindow[] = ['daily', 'weekly', 'monthly', 'annual'];
const INPUT_FILTERS: InputFilter[] = ['all', 'pointer', 'touch'];

export function HubView({ deviceProfile, onStartTest, onOpenCircuit }: HubViewProps) {
  const {
    activeAccount,
    dict,
    locale,
    timeWindow,
    inputFilter,
    summary,
    setTimeWindow,
    setInputFilter,
  } = useBenchmarkStore();

  const [selectedPillar, setSelectedPillar] = useState<'all' | PillarId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [comparePrev, setComparePrev] = useState(true);
  const [mobileChartTab, setMobileChartTab] = useState<'radar' | 'curve'>('radar');

  const recommendedModule = useMemo(() => {
    const unplayedFlagship = TEST_REGISTRY.find(
      (t) => t.inStandardCircuit && summary.perTest[t.id]?.bestScore === null,
    );
    if (unplayedFlagship) return unplayedFlagship;
    const unplayedAny = TEST_REGISTRY.find((t) => summary.perTest[t.id]?.bestScore === null);
    if (unplayedAny) return unplayedAny;
    return [...TEST_REGISTRY].sort((a, b) => {
      const sa = summary.perTest[a.id]?.averageScore ?? summary.perTest[a.id]?.bestScore ?? 100;
      const sb = summary.perTest[b.id]?.averageScore ?? summary.perTest[b.id]?.bestScore ?? 100;
      return sa - sb;
    })[0];
  }, [summary.perTest]);

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEST_REGISTRY.filter((t) => {
      if (selectedPillar !== 'all' && t.pillar !== selectedPillar) return false;
      if (!q) return true;
      const copy = dict.tests[t.id];
      return (
        copy.name.toLowerCase().includes(q) ||
        copy.shortDesc.toLowerCase().includes(q) ||
        t.citation.toLowerCase().includes(q) ||
        dict.pillars[t.pillar].toLowerCase().includes(q)
      );
    });
  }, [dict.pillars, dict.tests, searchQuery, selectedPillar]);

  const deltaColor =
    summary.deltaOverall === null
      ? 'text-[var(--text-secondary)]'
      : summary.deltaOverall >= 0
        ? 'text-[var(--state-success)]'
        : 'text-[var(--state-error)]';

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Top Hub Header + Temporal Window Controls */}
      <section aria-label={dict.hub.headline} className="flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[var(--text-secondary)] mb-1">
              {dict.hub.cookieAccountLabel}:{' '}
              <span className="text-[var(--text-primary)] font-medium">{activeAccount.displayName}</span>
              {' · '}
              {dict.inputProfiles[deviceProfile]}
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
              {dict.hub.headline}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
              {dict.hub.subtitle}
            </p>
          </div>

          {/* Time Window & Input Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label={dict.hub.evolutionTitle}
              className="inline-flex items-center p-1 rounded-lg bg-[var(--surface-1)] border border-[var(--border-subtle)]"
            >
              {TIME_WINDOWS.map((w) => {
                const active = timeWindow === w;
                return (
                  <button
                    key={w}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      sensory.click();
                      setTimeWindow(w);
                    }}
                    className={`px-3 py-1.5 min-h-[36px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {dict.windows[w]}
                  </button>
                );
              })}
            </div>

            {deviceProfile !== 'mobile' && (
              <div
                role="group"
                aria-label={dict.evolution.inputCol}
                className="inline-flex items-center p-1 rounded-lg bg-[var(--surface-1)] border border-[var(--border-subtle)]"
              >
                {INPUT_FILTERS.map((f) => {
                  const active = inputFilter === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        sensory.click();
                        setInputFilter(f);
                      }}
                      className={`px-2.5 py-1.5 min-h-[36px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[var(--surface-2)] text-[var(--text-primary)] font-medium'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {dict.inputProfiles[f]}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Central Telemetry Dashboard — Swiss 12-column instrument grid */}
        <div
          className={
            deviceProfile === 'desktop'
              ? 'grid grid-cols-12 gap-4 items-stretch'
              : deviceProfile === 'tablet'
                ? 'grid grid-cols-12 gap-4 items-stretch'
                : 'flex flex-col gap-4'
          }
        >
          {/* Block 1: Main Cognitive Average KPI */}
          <div
            className={`p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col justify-between gap-5 ${
              deviceProfile === 'desktop'
                ? 'col-span-4'
                : deviceProfile === 'tablet'
                  ? 'col-span-6'
                  : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)] mb-2">
                <span>{dict.hub.overallAverage}</span>
                <span className="font-mono">{dict.windows[`${timeWindow}Sub`]}</span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-5xl sm:text-6xl font-mono font-bold text-[var(--text-primary)] tabular-nums tracking-tight">
                  {summary.overallAverage !== null ? summary.overallAverage : '--'}
                </span>
                <span className="text-sm font-mono text-[var(--text-muted)]">/ 100</span>
              </div>

              <div className={`mt-2 flex items-center gap-1.5 text-xs font-mono tabular-nums ${deltaColor}`}>
                {summary.deltaOverall !== null ? (
                  <>
                    {summary.deltaOverall >= 0 ? (
                      <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {summary.deltaOverall >= 0 ? '+' : ''}
                      {summary.deltaOverall} pts {dict.hub.vsPrevious}
                    </span>
                  </>
                ) : (
                  <span>{dict.hub.noDataYet}</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-[var(--border-subtle)] pt-4 border-t border-[var(--border-subtle)]">
              <div className="pr-3">
                <div className="text-xs text-[var(--text-secondary)]">{dict.hub.sessionsInPeriod}</div>
                <div className="text-lg font-mono font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                  {summary.totalAttempts}
                </div>
              </div>
              <div className="pl-3">
                <div className="text-xs text-[var(--text-secondary)]">{dict.hub.activeStreak}</div>
                <div className="text-lg font-mono font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                  {summary.streakDays} {dict.hub.days}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  sensory.click();
                  onOpenCircuit();
                }}
                className="flex-1 min-h-[42px] px-4 py-2 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{dict.hub.runCircuitStandard}</span>
              </button>
              <button
                type="button"
                aria-label={dict.circuit.downloadCard}
                onClick={() => {
                  sensory.click();
                  downloadShareableCard(activeAccount, summary, dict);
                }}
                className="min-h-[42px] px-3.5 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--border-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{dict.hub.exportCard}</span>
              </button>
            </div>
          </div>

          {/* Mobile: Compact Switchable Chart Panel */}
          {deviceProfile === 'mobile' ? (
            <div className="p-4 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label={dict.hub.radarTitle}
                  className="inline-flex p-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileChartTab === 'radar'}
                    onClick={() => setMobileChartTab('radar')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                      mobileChartTab === 'radar'
                        ? 'bg-[var(--surface-2)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {dict.hub.radarTitle}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileChartTab === 'curve'}
                    onClick={() => setMobileChartTab('curve')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                      mobileChartTab === 'curve'
                        ? 'bg-[var(--surface-2)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {dict.hub.evolutionTitle}
                  </button>
                </div>
              </div>

              {mobileChartTab === 'radar' ? (
                <RadarChart
                  values={summary.pillarAverages}
                  previousValues={summary.previousPillarAverages}
                  showComparison={comparePrev}
                  labels={dict.pillars}
                  size={250}
                  title={dict.hub.radarTitle}
                />
              ) : (
                <EvolutionChart
                  points={summary.timeline}
                  emptyMessage={dict.hub.noDataYet}
                  height={190}
                />
              )}
            </div>
          ) : (
            <>
              {/* Block 2: Hexagonal Radar Chart */}
              <div
                className={`p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col justify-between ${
                  deviceProfile === 'desktop' ? 'col-span-4' : 'col-span-6'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {dict.hub.radarTitle}
                  </h2>
                  <button
                    type="button"
                    aria-pressed={comparePrev}
                    onClick={() => setComparePrev((v) => !v)}
                    className={`text-xs transition-colors whitespace-nowrap ${
                      comparePrev
                        ? 'text-[var(--accent-primary)] font-medium'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                    }`}
                  >
                    {dict.hub.radarCompareToggle}: {comparePrev ? 'ON' : 'OFF'}
                  </button>
                </div>
                <RadarChart
                  values={summary.pillarAverages}
                  previousValues={summary.previousPillarAverages}
                  showComparison={comparePrev}
                  labels={dict.pillars}
                  size={250}
                  title={dict.hub.radarTitle}
                />
              </div>

              {/* Block 3: Temporal Evolution Curve */}
              <div
                className={`p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col justify-between ${
                  deviceProfile === 'desktop' ? 'col-span-4' : 'col-span-12'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {dict.hub.evolutionTitle}
                  </h2>
                  <span className="text-xs font-mono text-[var(--text-secondary)]">
                    {dict.windows[timeWindow]}
                  </span>
                </div>
                <EvolutionChart
                  points={summary.timeline}
                  emptyMessage={dict.hub.noDataYet}
                  height={210}
                />
              </div>
            </>
          )}
        </div>

        {/* Tufte Small-Multiples 6-Pillar Calibration Strip */}
        <div
          role="group"
          aria-label={dict.hub.pillarCalibration}
          className="rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 divide-x divide-[var(--border-subtle)] overflow-hidden"
        >
          {PILLAR_ORDER.map((pillar) => {
            const val = summary.pillarAverages[pillar];
            const prev = summary.previousPillarAverages[pillar];
            const delta =
              val !== null && prev !== null ? Math.round((val - prev) * 10) / 10 : null;
            const isSelected = selectedPillar === pillar;

            return (
              <button
                key={pillar}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${dict.pillars[pillar]}: ${val !== null ? Math.round(val) : '--'}`}
                onClick={() => {
                  sensory.click();
                  setSelectedPillar((cur) => (cur === pillar ? 'all' : pillar));
                }}
                className={`p-3.5 text-left transition-colors flex flex-col justify-between gap-2 ${
                  isSelected ? 'bg-[var(--surface-2)]' : 'hover:bg-[var(--surface-2)]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] text-[var(--text-secondary)] truncate">
                  <span className="truncate">{dict.pillars[pillar]}</span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                    {val !== null ? Math.round(val) : '--'}
                  </span>
                  {delta !== null && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        delta >= 0 ? 'text-[var(--state-success)]' : 'text-[var(--state-error)]'
                      }`}
                    >
                      {delta >= 0 ? '+' : ''}
                      {delta}
                    </span>
                  )}
                </div>
                <div className="h-1 w-full rounded-full bg-[var(--surface-2)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-primary)] transition-[width] duration-300"
                    style={{ width: `${val !== null ? Math.max(4, val) : 0}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hick-Hyman Recommended Next Benchmark Strip */}
      {recommendedModule && (
        <section
          aria-label={dict.hub.recommendedNext}
          className="px-4 sm:px-5 py-3.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <div className="text-xs text-[var(--text-secondary)]">
              {dict.hub.recommendedNext} · {dict.pillars[recommendedModule.pillar]} ·{' '}
              {recommendedModule.citation}
            </div>
            <div className="text-sm sm:text-base font-semibold text-[var(--text-primary)] truncate mt-0.5">
              {dict.tests[recommendedModule.id].name}
              <span className="text-xs font-normal text-[var(--text-secondary)] ml-2 hidden md:inline">
                — {dict.tests[recommendedModule.id].shortDesc}
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-label={`${dict.hub.playTest}: ${dict.tests[recommendedModule.id].name}`}
            onPointerEnter={() => preloadTestModule(recommendedModule.id)}
            onClick={() => {
              sensory.click();
              onStartTest(recommendedModule.id);
            }}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--accent-primary)] text-[var(--text-primary)] hover:text-[var(--accent-contrast)] border border-[var(--border-strong)] hover:border-[var(--accent-primary)] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{dict.hub.playTest}</span>
          </button>
        </section>
      )}

      {/* Modular 24-Test Catalog */}
      <section aria-label={dict.hub.catalogTitle} className="flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              {dict.hub.catalogTitle}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]" aria-live="polite">
              {filteredTests.length} / {TEST_REGISTRY.length} · {dict.windows[timeWindow]}
            </p>
          </div>

          {/* Search + Pillar Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={dict.hub.searchPlaceholder}
                aria-label={dict.hub.searchPlaceholder}
                className="w-full sm:w-56 min-h-[38px] pl-9 pr-8 py-1.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border-subtle)] focus:border-[var(--accent-primary)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label={dict.arena.clear}
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label={dict.hub.pillarCalibration}
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1"
            >
              <button
                type="button"
                aria-pressed={selectedPillar === 'all'}
                onClick={() => {
                  sensory.click();
                  setSelectedPillar('all');
                }}
                className={`px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedPillar === 'all'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-semibold'
                    : 'bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {dict.hub.allPillars}
              </button>
              {PILLAR_ORDER.map((p) => {
                const active = selectedPillar === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      sensory.click();
                      setSelectedPillar(p);
                    }}
                    className={`px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-semibold'
                        : 'bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {dict.pillars[p]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filteredTests.length === 0 ? (
          <div
            role="status"
            className="p-8 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] text-center text-sm text-[var(--text-secondary)]"
          >
            {dict.hub.noMatchingTests}
          </div>
        ) : deviceProfile === 'mobile' ? (
          <div className="flex flex-col divide-y divide-[var(--border-subtle)] rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] overflow-hidden">
            {filteredTests.map((mod) => {
              const copy = dict.tests[mod.id];
              const stat = summary.perTest[mod.id];
              return (
                <button
                  key={mod.id}
                  type="button"
                  aria-label={`${copy.name} — ${dict.pillars[mod.pillar]}`}
                  onPointerEnter={() => preloadTestModule(mod.id)}
                  onFocus={() => preloadTestModule(mod.id)}
                  onClick={() => {
                    sensory.click();
                    onStartTest(mod.id);
                  }}
                  className="w-full min-h-[70px] px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-[var(--surface-2)] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {copy.name}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                      {dict.pillars[mod.pillar]} · {mod.citation}
                    </div>
                    <div className="text-xs font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                      {stat.averageRaw !== null
                        ? `${dict.hub.periodAvg}: ${mod.formatRaw(stat.averageRaw, locale)}`
                        : dict.hub.notPlayed}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {stat.averageScore !== null && (
                      <span className="font-mono text-sm font-semibold text-[var(--accent-primary)] tabular-nums">
                        {Math.round(stat.averageScore)}
                      </span>
                    )}
                    <ArrowRight className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div
            className={
              deviceProfile === 'desktop'
                ? 'grid grid-cols-3 gap-4'
                : 'grid grid-cols-2 gap-4'
            }
          >
            {filteredTests.map((mod) => {
              const copy = dict.tests[mod.id];
              const stat = summary.perTest[mod.id];
              const scoreFill = stat.averageScore ?? stat.bestScore ?? 0;

              return (
                <article
                  key={mod.id}
                  onPointerEnter={() => preloadTestModule(mod.id)}
                  className="p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1.5 truncate">
                      {dict.pillars[mod.pillar]} · {mod.citation} · ~{mod.durationSeconds}s
                    </div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {copy.name}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {copy.shortDesc}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="h-1 w-full rounded-full bg-[var(--surface-2)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent-primary)] transition-[width] duration-300"
                        style={{ width: `${scoreFill > 0 ? Math.max(4, scoreFill) : 0}%` }}
                      />
                    </div>

                    <div className="flex items-end justify-between gap-3 pt-1">
                      <div className="flex items-center gap-4 text-xs">
                        <div>
                          <div className="text-[var(--text-muted)]">{dict.hub.periodAvg}</div>
                          <div className="font-mono font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                            {stat.averageRaw !== null
                              ? mod.formatRaw(stat.averageRaw, locale)
                              : '--'}
                          </div>
                        </div>
                        <div>
                          <div className="text-[var(--text-muted)]">{dict.hub.personalBest}</div>
                          <div className="font-mono font-semibold text-[var(--accent-primary)] tabular-nums mt-0.5">
                            {stat.bestRaw !== null
                              ? mod.formatRaw(stat.bestRaw, locale)
                              : '--'}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-label={`${dict.hub.playTest}: ${copy.name}`}
                        onFocus={() => preloadTestModule(mod.id)}
                        onClick={() => {
                          sensory.click();
                          onStartTest(mod.id);
                        }}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--accent-primary)] text-[var(--text-primary)] hover:text-[var(--accent-contrast)] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{dict.hub.playTest}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
