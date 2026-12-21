import { BookOpen, Calculator, ShieldCheck } from 'lucide-react';
import { scoreToPercentile } from '../core/scoring';
import { useBenchmarkStore } from '../hooks/useBenchmarkStore';
import { TEST_REGISTRY } from '../tests/registry';

const TIER_BANDS: Array<{
  tierKey: 'tierElite' | 'tierAdvanced' | 'tierAboveAverage' | 'tierAverage' | 'tierDeveloping';
  range: string;
  sampleScore: number;
  toneClass: string;
}> = [
  { tierKey: 'tierElite', range: '88 – 100', sampleScore: 92, toneClass: 'text-[var(--state-success)]' },
  { tierKey: 'tierAdvanced', range: '74 – 87', sampleScore: 80, toneClass: 'text-[var(--accent-primary)]' },
  { tierKey: 'tierAboveAverage', range: '58 – 73', sampleScore: 65, toneClass: 'text-[var(--text-primary)]' },
  { tierKey: 'tierAverage', range: '40 – 57', sampleScore: 50, toneClass: 'text-[var(--text-secondary)]' },
  { tierKey: 'tierDeveloping', range: '0 – 39', sampleScore: 28, toneClass: 'text-[var(--state-warning)]' },
];

export function MethodologyView() {
  const { dict } = useBenchmarkStore();
  const m = dict.methodology;

  const algorithms = [
    {
      title: m.algoMedianTitle,
      formula: 'MAD = 1.4826 × med(|x − med|) · CoV = MAD / med',
      desc: m.algoMedianDesc,
      ref: 'Leys et al., 2013 · Dinges & Powell, 1985',
    },
    {
      title: m.algoSdtTitle,
      formula: "d' = Z(H) − Z(FA) · c = −0.5 × (Z(H) + Z(FA))",
      desc: m.algoSdtDesc,
      ref: 'Macmillan & Creelman, 2005 · Hautus, 1995',
    },
    {
      title: m.algoIesTitle,
      formula: 'IES = RT / PC',
      desc: m.algoIesDesc,
      ref: 'Townsend & Ashby, 1978',
    },
    {
      title: m.algoCowanTitle,
      formula: 'K = N × (H − FA)',
      desc: m.algoCowanDesc,
      ref: 'Luck & Vogel, 1997 · Cowan, 2001',
    },
    {
      title: m.algoFittsTitle,
      formula: 'TP = log₂(D / W + 1) / MT  (bits/s)',
      desc: m.algoFittsDesc,
      ref: 'Fitts, 1954 · ISO 9241-411',
    },
    {
      title: m.algoConflictTitle,
      formula: 'Δ = med(RT_incong) − med(RT_cong)',
      desc: m.algoConflictDesc,
      ref: 'Eriksen, 1974 · Simon, 1967 · Shallice, 1982',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-8">
      {/* Page Header */}
      <header className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)]">
          <Calculator className="w-4 h-4" aria-hidden="true" />
          <span>
            {TEST_REGISTRY.length} {m.headerKicker}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-balance">
          {m.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-3xl leading-relaxed">
          {m.subtitle}
        </p>
      </header>

      {/* Section 1: Score Normalization (0-100) & Logistic Percentile */}
      <section
        aria-labelledby="meth-norm-heading"
        className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div>
            <h2 id="meth-norm-heading" className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
              01. {m.normTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
              {m.normBody}
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
            <div>
              <div className="text-xs text-[var(--text-muted)] mb-1">{m.normFormulaLabel}</div>
              <pre className="text-xs sm:text-sm font-mono text-[var(--accent-primary)] overflow-x-auto py-1 tabular-nums">
                Score = clamp(10 + ((x − base) / (elite − base)) × 88, 0, 100)
              </pre>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{m.normInverseNote}</p>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <div className="text-xs text-[var(--text-muted)] mb-1">{m.percentileFormulaLabel}</div>
              <pre className="text-xs sm:text-sm font-mono text-[var(--accent-primary)] overflow-x-auto py-1 tabular-nums">
                Percentile = clamp(100 / (1 + e^(−0.085 × (Score − 52))), 1, 99)
              </pre>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{m.percentileNote}</p>
            </div>
          </div>
        </div>

        {/* Calibrated Tier Reference Table (live computed from scoreToPercentile) */}
        <div className="lg:col-span-5 lg:pl-6 lg:border-l border-[var(--border-subtle)]">
          <h3 className="text-xs font-semibold text-[var(--text-secondary)] mb-3">
            {m.tiersTableTitle}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    {m.colTier}
                  </th>
                  <th scope="col" className="py-2 px-3 font-medium">
                    {m.colIndex}
                  </th>
                  <th scope="col" className="py-2 pl-3 font-medium text-right">
                    {m.colTop}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]/70">
                {TIER_BANDS.map((band) => {
                  const pct = scoreToPercentile(band.sampleScore);
                  const topVal = Math.max(1, 100 - pct);
                  return (
                    <tr key={band.tierKey}>
                      <td className={`py-2.5 pr-3 font-semibold ${band.toneClass}`}>
                        {dict.tiers[band.tierKey]}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[var(--text-primary)] tabular-nums">
                        {band.range}
                      </td>
                      <td className="py-2.5 pl-3 font-mono text-[var(--text-secondary)] text-right tabular-nums">
                        ~Top {topVal}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 2: Pillar Averages, Global Index & Time Windows */}
      <section aria-labelledby="meth-agg-heading" className="space-y-4">
        <h2 id="meth-agg-heading" className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
          02. {m.aggTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="pt-4 border-t border-[var(--border-strong)] space-y-1.5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{m.aggPillarsTitle}</h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {m.aggPillarsDesc}
            </p>
          </div>
          <div className="pt-4 border-t border-[var(--border-strong)] space-y-1.5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{m.aggDeltaTitle}</h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {m.aggDeltaDesc}
            </p>
          </div>
          <div className="pt-4 border-t border-[var(--border-strong)] space-y-1.5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{m.aggInputTitle}</h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {m.aggInputDesc}
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Core Psychometric Algorithms */}
      <section aria-labelledby="meth-algos-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2 id="meth-algos-heading" className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
            03. {m.algosTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {algorithms.map((algo) => (
            <article
              key={algo.title}
              className="p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{algo.title}</h3>
                <code className="block text-xs font-mono text-[var(--accent-primary)] tabular-nums break-words">
                  {algo.formula}
                </code>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {algo.desc}
                </p>
              </div>
              <div className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]/70">
                {algo.ref}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 4: Local Calibration & Privacy Footnote */}
      <section
        aria-label={m.noteTitle}
        className="p-4 sm:p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex items-start gap-3.5"
      >
        <ShieldCheck className="w-5 h-5 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{m.noteTitle}</h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {m.noteBody}
          </p>
        </div>
      </section>
    </div>
  );
}
