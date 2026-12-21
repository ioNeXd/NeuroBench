import type { ComponentType, LazyExoticComponent } from 'react';

export type PillarId =
  | 'reflex'
  | 'motor'
  | 'memory'
  | 'perception'
  | 'logic'
  | 'processing';

export type TestId =
  | 'visual-reaction'
  | 'auditory-reaction'
  | 'go-no-go'
  | 'eriksen-flanker'
  | 'pvt-vigilance'
  | 'aim-trainer'
  | 'tracking'
  | 'internal-rhythm'
  | 'fitts-shuttle'
  | 'choice-reaction'
  | 'visual-memory'
  | 'sequence-memory'
  | 'number-memory'
  | 'verbal-memory'
  | 'change-detection'
  | 'schulte-table'
  | 'anomaly-detection'
  | 'mental-rotation'
  | 'trail-making-b'
  | 'simon-task'
  | 'stroop'
  | 'math-patterns'
  | 'n-back'
  | 'wisconsin-sort'
  | 'matrix-reasoning'
  | 'chimp-test'
  | 'typing-speed'
  | 'digit-symbol'
  | 'tower-of-london'
  | 'backward-span';

export type DeviceProfile = 'mobile' | 'tablet' | 'desktop';
export type InputProfile = 'touch' | 'pointer';
export type InputFilter = 'all' | InputProfile;
export type TimeWindow = 'daily' | 'weekly' | 'monthly' | 'annual';
export type LocaleCode = 'pt-BR' | 'en-US';
export type CircuitMode = 'standard' | 'complete';
export type ThemeId = 'obsidian' | 'clinical' | 'amber' | 'high-contrast';
export type FontMode = 'precision' | 'hyperlegible';

export interface SecondaryMetric {
  labelKey: string;
  value: string;
}

export interface TestRunResult {
  rawValue: number;
  secondaryMetrics: SecondaryMetric[];
}

export interface EvaluatedScore {
  normalizedScore: number; // 0 to 100
  percentile: number; // 1 to 99
  tierKey: 'tierElite' | 'tierAdvanced' | 'tierAboveAverage' | 'tierAverage' | 'tierDeveloping';
}

export interface TestAttempt {
  id: string;
  accountId: string;
  testId: TestId;
  pillar: PillarId;
  inputProfile: InputProfile;
  source?: 'individual' | 'circuit';
  rawValue: number;
  secondaryMetrics: SecondaryMetric[];
  normalizedScore: number;
  percentile: number;
  timestamp: string; // ISO string
}

export interface CircuitRun {
  id: string;
  accountId: string;
  mode: CircuitMode;
  inputProfile: InputProfile;
  overallIndex: number;
  pillarScores: Record<PillarId, number>;
  attemptIds: string[];
  completedAt: string;
}

export interface AccountProfile {
  accountId: string;
  displayName: string;
  accentColor: string;
  locale: LocaleCode;
  theme?: ThemeId;
  fontMode?: FontMode;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  createdAt: string;
  lastActiveDate: string; // YYYY-MM-DD
  streakDays: number;
  cachedOverallAvg: number | null;
}

export interface AccountVault {
  version: 1;
  accountId: string;
  attempts: TestAttempt[];
  circuits: CircuitRun[];
}

export interface TimelinePoint {
  key: string;
  label: string;
  average: number | null;
  count: number;
}

export interface PerTestPeriodStats {
  testId: TestId;
  count: number;
  averageRaw: number | null;
  averageScore: number | null;
  bestRaw: number | null;
  bestScore: number | null;
  previousAverageScore: number | null;
  deltaScore: number | null;
}

export interface PeriodSummary {
  window: TimeWindow;
  totalAttempts: number;
  activeTestsCount: number;
  overallAverage: number | null;
  previousOverallAverage: number | null;
  deltaOverall: number | null;
  pillarAverages: Record<PillarId, number | null>;
  previousPillarAverages: Record<PillarId, number | null>;
  timeline: TimelinePoint[];
  perTest: Record<TestId, PerTestPeriodStats>;
  streakDays: number;
  bestPillar: PillarId | null;
}

export interface GameArenaProps {
  deviceProfile: DeviceProfile;
  inputProfile: InputProfile;
  onComplete: (result: TestRunResult) => void;
  onLiveStat?: (label: string, value: string) => void;
}

export interface BenchmarkTestModule {
  id: TestId;
  pillar: PillarId;
  higherIsBetter: boolean;
  unitKey: string;
  durationSeconds: number;
  inStandardCircuit: boolean;
  inputSupport: 'universal' | 'pointer-favored' | 'keyboard-favored';
  citation: string;
  formatRaw: (value: number, locale: LocaleCode) => string;
  evaluate: (rawValue: number) => EvaluatedScore;
  loader: () => Promise<{ default: ComponentType<GameArenaProps> }>;
  Component: LazyExoticComponent<ComponentType<GameArenaProps>>;
}

export const PILLAR_ORDER: PillarId[] = [
  'reflex',
  'motor',
  'memory',
  'perception',
  'logic',
  'processing',
];
