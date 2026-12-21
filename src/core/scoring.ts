import type { EvaluatedScore, LocaleCode, TestId } from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function tierFromScore(score: number): EvaluatedScore['tierKey'] {
  if (score >= 88) return 'tierElite';
  if (score >= 74) return 'tierAdvanced';
  if (score >= 58) return 'tierAboveAverage';
  if (score >= 40) return 'tierAverage';
  return 'tierDeveloping';
}

/**
 * Converts a normalized 0..100 score to an estimated percentile (1..99)
 * using a smooth logistic S-curve centered around 52.
 */
export function scoreToPercentile(score: number): number {
  const k = 0.085;
  const logistic = 1 / (1 + Math.exp(-k * (score - 52)));
  return Math.round(clamp(logistic * 100, 1, 99));
}

/**
 * Evaluates lower-is-better metrics (e.g., ms, seconds, deviation ms).
 * `elite` maps near 98, `poor` maps near 10.
 */
function scoreLowerIsBetter(raw: number, elite: number, poor: number): EvaluatedScore {
  const safeRaw = Number.isFinite(raw) ? raw : poor;
  const ratio = (poor - safeRaw) / Math.max(1e-6, poor - elite);
  const normalizedScore = Math.round(clamp(10 + ratio * 88, 0, 100));
  return {
    normalizedScore,
    percentile: scoreToPercentile(normalizedScore),
    tierKey: tierFromScore(normalizedScore),
  };
}

/**
 * Evaluates higher-is-better metrics (e.g., levels, digits, WPM, %, points, Cowan K).
 */
function scoreHigherIsBetter(raw: number, poor: number, elite: number): EvaluatedScore {
  const safeRaw = Number.isFinite(raw) ? raw : poor;
  const ratio = (safeRaw - poor) / Math.max(1e-6, elite - poor);
  const normalizedScore = Math.round(clamp(10 + ratio * 88, 0, 100));
  return {
    normalizedScore,
    percentile: scoreToPercentile(normalizedScore),
    tierKey: tierFromScore(normalizedScore),
  };
}

export function evaluateTestScore(testId: TestId, rawValue: number): EvaluatedScore {
  switch (testId) {
    // 1. Reflex & Inhibition (5)
    case 'visual-reaction':
      // Median RT across 5 rounds: elite ~160ms, slow ~460ms
      return scoreLowerIsBetter(rawValue, 160, 460);
    case 'auditory-reaction':
      // Auditory reaction ~35ms faster than visual: elite ~130ms, slow ~410ms
      return scoreLowerIsBetter(rawValue, 130, 410);
    case 'go-no-go':
      // Net score in 30s (hits - 2*falseAlarms): poor 4, elite 34
      return scoreHigherIsBetter(rawValue, 4, 34);
    case 'eriksen-flanker':
      // Net selective-attention score across 30s: poor 6, elite 42
      return scoreHigherIsBetter(rawValue, 6, 42);
    case 'pvt-vigilance':
      // Psychomotor Vigilance Task (Dinges & Powell, 1985): median RT across 8 unpredictable vigilance trials
      return scoreLowerIsBetter(rawValue, 210, 520);

    // 2. Motor Coordination (5)
    case 'aim-trainer':
      // Average ms per target across 25 targets: elite 320ms, slow 950ms
      return scoreLowerIsBetter(rawValue, 320, 950);
    case 'tracking':
      // % time locked on moving target over 20s: poor 15%, elite 94%
      return scoreHigherIsBetter(rawValue, 15, 94);
    case 'internal-rhythm':
      // Mean absolute deviation in ms across 8 silent beats: elite 18ms, poor 175ms
      return scoreLowerIsBetter(rawValue, 18, 175);
    case 'fitts-shuttle':
      // Fitts's Law throughput in bits/s across 16 reciprocal movements: poor 1.6, elite 6.8
      return scoreHigherIsBetter(rawValue, 1.6, 6.8);
    case 'choice-reaction':
      // Hick-Hyman 4-Choice Reaction Time (median RT penalized for errors): elite 285ms, slow 720ms
      return scoreLowerIsBetter(rawValue, 285, 720);

    // 3. Memory (5)
    case 'visual-memory':
      // Max level reached: poor 2, elite 14
      return scoreHigherIsBetter(rawValue, 2, 14);
    case 'sequence-memory':
      // Longest sequence: poor 2, elite 16
      return scoreHigherIsBetter(rawValue, 2, 16);
    case 'number-memory':
      // Max digits recalled: poor 3, elite 13
      return scoreHigherIsBetter(rawValue, 3, 13);
    case 'verbal-memory':
      // Total words correctly judged: poor 8, elite 75
      return scoreHigherIsBetter(rawValue, 8, 75);
    case 'change-detection':
      // Luck-Vogel Change Detection: Cowan's K working memory capacity (0..5.0 items): poor 1.0, elite 4.6
      return scoreHigherIsBetter(rawValue, 1.0, 4.6);

    // 4. Visual Perception (5)
    case 'schulte-table':
      // Total seconds to scan 1..25: elite 14s, slow 65s
      return scoreLowerIsBetter(rawValue, 14, 65);
    case 'anomaly-detection':
      // Max perceptual level reached in 45s: poor 3, elite 24
      return scoreHigherIsBetter(rawValue, 3, 24);
    case 'mental-rotation':
      // Net correct spatial judgments in 45s: poor 3, elite 26
      return scoreHigherIsBetter(rawValue, 3, 26);
    case 'trail-making-b':
      // Total seconds to connect 1-A-2-B...10-J: elite 15s, slow 68s
      return scoreLowerIsBetter(rawValue, 15, 68);
    case 'simon-task':
      // Simon Spatial Interference net score across 30s: poor 6, elite 40
      return scoreHigherIsBetter(rawValue, 6, 40);

    // 5. Logic & Working Memory (5)
    case 'stroop':
      // Net correct ink choices in 30s: poor 4, elite 30
      return scoreHigherIsBetter(rawValue, 4, 30);
    case 'math-patterns':
      // Net correct solutions in 45s: poor 3, elite 26
      return scoreHigherIsBetter(rawValue, 3, 26);
    case 'n-back':
      // Accuracy percentage across 2-back trials (0..100): poor 35%, elite 98%
      return scoreHigherIsBetter(rawValue, 35, 98);
    case 'wisconsin-sort':
      // Net correct set-shifting matches across 24 cards: poor 6, elite 22
      return scoreHigherIsBetter(rawValue, 6, 22);
    case 'matrix-reasoning':
      // Raven-style progressive geometric matrices solved (out of 10): poor 2, elite 10
      return scoreHigherIsBetter(rawValue, 2, 10);

    // 6. Writing & Processing (5)
    case 'chimp-test':
      // Highest count passed (starts at 4): poor 3, elite 14
      return scoreHigherIsBetter(rawValue, 3, 14);
    case 'typing-speed':
      // Net WPM in 30s: poor 15 WPM, elite 95 WPM
      return scoreHigherIsBetter(rawValue, 15, 95);
    case 'digit-symbol':
      // Correct WAIS symbol-digit substitutions in 45s: poor 10, elite 48
      return scoreHigherIsBetter(rawValue, 10, 48);
    case 'tower-of-london':
      // Executive planning efficiency across 5 puzzles (% of optimal moves): poor 40%, elite 100%
      return scoreHigherIsBetter(rawValue, 40, 100);
    case 'backward-span':
      // WAIS-IV Reverse Digit Span (max reversed digits recalled): poor 2, elite 9
      return scoreHigherIsBetter(rawValue, 2, 9);
  }
}

export function formatRawMetric(testId: TestId, rawValue: number, locale: LocaleCode): string {
  const num = Number.isFinite(rawValue) ? rawValue : 0;
  const intlLocale = locale === 'pt-BR' ? 'pt-BR' : 'en-US';
  switch (testId) {
    case 'visual-reaction':
    case 'auditory-reaction':
    case 'pvt-vigilance':
    case 'aim-trainer':
    case 'internal-rhythm':
    case 'choice-reaction':
      return `${Math.round(num)} ms`;
    case 'fitts-shuttle':
      return `${num.toLocaleString(intlLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} bits/s`;
    case 'change-detection':
      return `K = ${num.toLocaleString(intlLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    case 'tracking':
    case 'n-back':
    case 'tower-of-london':
      return `${num.toLocaleString(intlLocale, { maximumFractionDigits: 1 })}%`;
    case 'schulte-table':
    case 'trail-making-b':
      return `${num.toLocaleString(intlLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
    case 'typing-speed':
      return `${Math.round(num)} WPM`;
    default:
      return `${Math.round(num)}`;
  }
}
