import { lazy } from 'react';
import { evaluateTestScore, formatRawMetric } from '../core/scoring';
import type { BenchmarkTestModule, PillarId, TestId } from '../core/types';

function defineTest(
  config: Omit<BenchmarkTestModule, 'Component' | 'evaluate' | 'formatRaw'>,
): BenchmarkTestModule {
  return {
    ...config,
    evaluate: (rawValue: number) => evaluateTestScore(config.id, rawValue),
    formatRaw: (value, locale) => formatRawMetric(config.id, value, locale),
    Component: lazy(config.loader),
  };
}

/**
 * Single Modular Plugin Registry for all 30 Cognitive Benchmarks (6 pillars × 5 tests).
 * To add a new benchmark test in the future:
 * 1. Create the component under `src/tests/games/` implementing `GameArenaProps`
 * 2. Add its scoring curve to `src/core/scoring.ts` and copy to i18n dictionaries
 * 3. Register one `defineTest(...)` entry here — Hub, Radar, Circuit, Evolution & PNG Card auto-sync.
 */
export const TEST_REGISTRY: BenchmarkTestModule[] = [
  // 1. Reflex & Inhibition (5)
  defineTest({
    id: 'visual-reaction',
    pillar: 'reflex',
    higherIsBetter: false,
    unitKey: 'ms',
    durationSeconds: 20,
    inStandardCircuit: true,
    inputSupport: 'universal',
    citation: 'Donders, 1868',
    loader: () => import('./games/VisualReactionTest'),
  }),
  defineTest({
    id: 'auditory-reaction',
    pillar: 'reflex',
    higherIsBetter: false,
    unitKey: 'ms',
    durationSeconds: 20,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Welford, 1980',
    loader: () => import('./games/AuditoryReactionTest'),
  }),
  defineTest({
    id: 'go-no-go',
    pillar: 'reflex',
    higherIsBetter: true,
    unitKey: 'points',
    durationSeconds: 30,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Donders C-Task',
    loader: () => import('./games/GoNoGoTest'),
  }),
  defineTest({
    id: 'eriksen-flanker',
    pillar: 'reflex',
    higherIsBetter: true,
    unitKey: 'points',
    durationSeconds: 30,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Eriksen & Eriksen, 1974',
    loader: () => import('./games/EriksenFlankerTest'),
  }),
  defineTest({
    id: 'pvt-vigilance',
    pillar: 'reflex',
    higherIsBetter: false,
    unitKey: 'ms',
    durationSeconds: 30,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Dinges & Powell, 1985 (PVT)',
    loader: () => import('./games/PvtVigilanceTest'),
  }),

  // 2. Motor Coordination (5)
  defineTest({
    id: 'aim-trainer',
    pillar: 'motor',
    higherIsBetter: false,
    unitKey: 'msPerTarget',
    durationSeconds: 25,
    inStandardCircuit: true,
    inputSupport: 'pointer-favored',
    citation: 'ISO 9241-411',
    loader: () => import('./games/AimTrainerTest'),
  }),
  defineTest({
    id: 'tracking',
    pillar: 'motor',
    higherIsBetter: true,
    unitKey: 'percent',
    durationSeconds: 20,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Pursuit Rotor',
    loader: () => import('./games/TrackingTest'),
  }),
  defineTest({
    id: 'internal-rhythm',
    pillar: 'motor',
    higherIsBetter: false,
    unitKey: 'errorMs',
    durationSeconds: 18,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Wing & Kristofferson, 1973',
    loader: () => import('./games/InternalRhythmTest'),
  }),
  defineTest({
    id: 'fitts-shuttle',
    pillar: 'motor',
    higherIsBetter: true,
    unitKey: 'bitsPerSec',
    durationSeconds: 20,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Fitts, 1954',
    loader: () => import('./games/FittsShuttleTest'),
  }),
  defineTest({
    id: 'choice-reaction',
    pillar: 'motor',
    higherIsBetter: false,
    unitKey: 'ms',
    durationSeconds: 25,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Hick, 1952 · Hyman, 1953',
    loader: () => import('./games/ChoiceReactionTest'),
  }),

  // 3. Memory (5)
  defineTest({
    id: 'visual-memory',
    pillar: 'memory',
    higherIsBetter: true,
    unitKey: 'level',
    durationSeconds: 45,
    inStandardCircuit: true,
    inputSupport: 'universal',
    citation: 'CANTAB PAL / Pattern',
    loader: () => import('./games/VisualMemoryTest'),
  }),
  defineTest({
    id: 'sequence-memory',
    pillar: 'memory',
    higherIsBetter: true,
    unitKey: 'steps',
    durationSeconds: 45,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Corsi, 1972',
    loader: () => import('./games/SequenceMemoryTest'),
  }),
  defineTest({
    id: 'number-memory',
    pillar: 'memory',
    higherIsBetter: true,
    unitKey: 'digits',
    durationSeconds: 40,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Miller, 1956 · WAIS Span',
    loader: () => import('./games/NumberMemoryTest'),
  }),
  defineTest({
    id: 'verbal-memory',
    pillar: 'memory',
    higherIsBetter: true,
    unitKey: 'words',
    durationSeconds: 45,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Recognition Memory',
    loader: () => import('./games/VerbalMemoryTest'),
  }),
  defineTest({
    id: 'change-detection',
    pillar: 'memory',
    higherIsBetter: true,
    unitKey: 'cowanK',
    durationSeconds: 35,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Luck & Vogel, 1997 · Cowan, 2001',
    loader: () => import('./games/ChangeDetectionTest'),
  }),

  // 4. Visual Perception (5)
  defineTest({
    id: 'schulte-table',
    pillar: 'perception',
    higherIsBetter: false,
    unitKey: 'seconds',
    durationSeconds: 30,
    inStandardCircuit: true,
    inputSupport: 'universal',
    citation: 'Schulte Perceptual Grid',
    loader: () => import('./games/SchulteTableTest'),
  }),
  defineTest({
    id: 'anomaly-detection',
    pillar: 'perception',
    higherIsBetter: true,
    unitKey: 'level',
    durationSeconds: 45,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Treisman Pop-Out Search',
    loader: () => import('./games/AnomalyDetectionTest'),
  }),
  defineTest({
    id: 'mental-rotation',
    pillar: 'perception',
    higherIsBetter: true,
    unitKey: 'points',
    durationSeconds: 45,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Shepard & Metzler, 1971',
    loader: () => import('./games/MentalRotationTest'),
  }),
  defineTest({
    id: 'trail-making-b',
    pillar: 'perception',
    higherIsBetter: false,
    unitKey: 'seconds',
    durationSeconds: 35,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Reitan, 1958 (TMT-B)',
    loader: () => import('./games/TrailMakingBTest'),
  }),
  defineTest({
    id: 'simon-task',
    pillar: 'perception',
    higherIsBetter: true,
    unitKey: 'points',
    durationSeconds: 30,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Simon & Rudell, 1967',
    loader: () => import('./games/SimonTaskTest'),
  }),

  // 5. Logic & Working Memory (5)
  defineTest({
    id: 'stroop',
    pillar: 'logic',
    higherIsBetter: true,
    unitKey: 'points',
    durationSeconds: 30,
    inStandardCircuit: true,
    inputSupport: 'universal',
    citation: 'Stroop, 1935',
    loader: () => import('./games/StroopTest'),
  }),
  defineTest({
    id: 'math-patterns',
    pillar: 'logic',
    higherIsBetter: true,
    unitKey: 'points',
    durationSeconds: 45,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Fluid Reasoning',
    loader: () => import('./games/MathPatternsTest'),
  }),
  defineTest({
    id: 'n-back',
    pillar: 'logic',
    higherIsBetter: true,
    unitKey: 'percent',
    durationSeconds: 45,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Kirchner, 1958',
    loader: () => import('./games/NBackTest'),
  }),
  defineTest({
    id: 'wisconsin-sort',
    pillar: 'logic',
    higherIsBetter: true,
    unitKey: 'points',
    durationSeconds: 50,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Berg, 1948 (WCST)',
    loader: () => import('./games/WisconsinSortTest'),
  }),
  defineTest({
    id: 'matrix-reasoning',
    pillar: 'logic',
    higherIsBetter: true,
    unitKey: 'points',
    durationSeconds: 50,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Raven, 1938 (RPM)',
    loader: () => import('./games/MatrixReasoningTest'),
  }),

  // 6. Writing & Processing (5)
  defineTest({
    id: 'chimp-test',
    pillar: 'processing',
    higherIsBetter: true,
    unitKey: 'numbers',
    durationSeconds: 45,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Inoue & Matsuzawa, 2007',
    loader: () => import('./games/ChimpTest'),
  }),
  defineTest({
    id: 'typing-speed',
    pillar: 'processing',
    higherIsBetter: true,
    unitKey: 'wpm',
    durationSeconds: 30,
    inStandardCircuit: true,
    inputSupport: 'keyboard-favored',
    citation: 'Motor Lexical Speed',
    loader: () => import('./games/TypingSpeedTest'),
  }),
  defineTest({
    id: 'digit-symbol',
    pillar: 'processing',
    higherIsBetter: true,
    unitKey: 'points',
    durationSeconds: 45,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Wechsler WAIS (DSST)',
    loader: () => import('./games/DigitSymbolTest'),
  }),
  defineTest({
    id: 'tower-of-london',
    pillar: 'processing',
    higherIsBetter: true,
    unitKey: 'percent',
    durationSeconds: 60,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Shallice, 1982 (ToL)',
    loader: () => import('./games/TowerOfLondonTest'),
  }),
  defineTest({
    id: 'backward-span',
    pillar: 'processing',
    higherIsBetter: true,
    unitKey: 'digits',
    durationSeconds: 45,
    inStandardCircuit: false,
    inputSupport: 'universal',
    citation: 'Wechsler WAIS-IV (Backward)',
    loader: () => import('./games/BackwardSpanTest'),
  }),
];

export const TEST_BY_ID: Record<TestId, BenchmarkTestModule> = TEST_REGISTRY.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TestId, BenchmarkTestModule>,
);

export function getTestsByPillar(pillar: PillarId): BenchmarkTestModule[] {
  return TEST_REGISTRY.filter((t) => t.pillar === pillar);
}

export function getStandardCircuitTests(): BenchmarkTestModule[] {
  return TEST_REGISTRY.filter((t) => t.inStandardCircuit);
}

const preloaded = new Set<TestId>();
export function preloadTestModule(id: TestId): void {
  if (preloaded.has(id)) return;
  const mod = TEST_BY_ID[id];
  if (!mod) return;
  preloaded.add(id);
  void mod.loader().catch(() => {
    preloaded.delete(id);
  });
}
