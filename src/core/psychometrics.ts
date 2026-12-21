/**
 * Peer-reviewed Psychometric & Cognitive Chronometry Engine.
 *
 * Implements standard statistical algorithms from experimental psychology:
 * 1. Robust RT Statistics: Median, MAD (Leys et al., 2013), Intra-Individual Variability (IIV/CoV),
 *    and Attentional Lapse count (>500 ms, Dinges & Powell, 1985).
 * 2. Signal Detection Theory (Macmillan & Creelman, 2005): d-prime (d') & response bias (c)
 *    with Hautus (1995) log-linear correction and Beasley-Springer-Moro inverse normal CDF.
 * 3. Inverse Efficiency Score (IES = RT / PC, Townsend & Ashby, 1978).
 * 4. Cowan's K visual working-memory capacity (Cowan, 2001; Luck & Vogel, 1997).
 * 5. Ordinary Least Squares (OLS) trend slope for learning / fatigue tracking.
 */

export interface RobustRtStats {
  count: number;
  medianMs: number;
  meanMs: number;
  bestMs: number;
  madMs: number; // Scaled MAD (1.4826 * median absolute deviation)
  covPct: number; // Robust Coefficient of Variation (IIV %)
  consistencyScore: number; // 0..100 stability index (higher = steadier)
  lapses: number; // Trials > 500 ms (PVT attentional lapse threshold)
}

export interface SignalDetectionResult {
  hitRate: number;
  falseAlarmRate: number;
  dPrime: number; // Perceptual / mnemonic sensitivity (typically 0..4.5)
  criterion: number; // Response bias c (< 0 liberal, > 0 conservative)
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function median(values: number[]): number {
  const clean = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (clean.length === 0) return 0;
  const mid = Math.floor(clean.length / 2);
  return clean.length % 2 === 1 ? clean[mid] : (clean[mid - 1] + clean[mid]) / 2;
}

/**
 * Computes robust reaction-time statistics designed for right-skewed Ex-Gaussian RT data.
 */
export function computeRobustRtStats(
  samplesMs: number[],
  lapseThresholdMs = 500,
): RobustRtStats {
  const clean = samplesMs.filter((v) => Number.isFinite(v) && v > 0);
  if (clean.length === 0) {
    return {
      count: 0,
      medianMs: 0,
      meanMs: 0,
      bestMs: 0,
      madMs: 0,
      covPct: 0,
      consistencyScore: 0,
      lapses: 0,
    };
  }

  const med = median(clean);
  const mean = clean.reduce((s, v) => s + v, 0) / clean.length;
  const best = Math.min(...clean);
  const absDevs = clean.map((v) => Math.abs(v - med));
  // 1.4826 scales MAD to match standard deviation under a normal distribution (Leys et al., 2013)
  const scaledMad = median(absDevs) * 1.4826;
  const covPct = med > 0 ? (scaledMad / med) * 100 : 0;
  const consistencyScore = Math.round(clamp(100 - covPct * 2.2, 0, 100));
  const lapses = clean.filter((v) => v > lapseThresholdMs).length;

  return {
    count: clean.length,
    medianMs: Math.round(med),
    meanMs: Math.round(mean),
    bestMs: Math.round(best),
    madMs: Math.round(scaledMad),
    covPct: Math.round(covPct * 10) / 10,
    consistencyScore,
    lapses,
  };
}

/**
 * Beasley-Springer-Moro approximation for the inverse standard normal CDF (probit function).
 * Accurate to < 1e-7 across (0, 1).
 */
export function inverseNormalCdf(p: number): number {
  const clamped = clamp(p, 1e-6, 1 - 1e-6);
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
    1.38357751867269e2, -3.066479806614716e1, 2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
    6.680131188771972e1, -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838,
    -2.549732539343734, 4.374664141464968, 2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996,
    3.754408661907416,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (clamped < pLow) {
    const q = Math.sqrt(-2 * Math.log(clamped));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (clamped <= pHigh) {
    const q = clamped - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - clamped));
  return -(
    (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

/**
 * Computes Signal Detection Theory sensitivity (d') and bias criterion (c)
 * using Hautus (1995) log-linear correction (+0.5 / +1) to prevent infinite z-scores.
 */
export function computeSignalDetection(
  hits: number,
  misses: number,
  falseAlarms: number,
  correctRejections: number,
): SignalDetectionResult {
  const safeHits = Math.max(0, hits);
  const safeMisses = Math.max(0, misses);
  const safeFa = Math.max(0, falseAlarms);
  const safeCr = Math.max(0, correctRejections);

  const signalTrials = safeHits + safeMisses;
  const noiseTrials = safeFa + safeCr;

  const hitRate = (safeHits + 0.5) / (signalTrials + 1);
  const falseAlarmRate = (safeFa + 0.5) / (noiseTrials + 1);

  const zHit = inverseNormalCdf(hitRate);
  const zFa = inverseNormalCdf(falseAlarmRate);

  const rawDPrime = Math.round((zHit - zFa) * 100) / 100;
  const rawCriterion = Math.round(-0.5 * (zHit + zFa) * 100) / 100;
  const dPrime = rawDPrime === 0 ? 0 : rawDPrime;
  const criterion = rawCriterion === 0 ? 0 : rawCriterion;

  return {
    hitRate: Math.round(hitRate * 1000) / 1000,
    falseAlarmRate: Math.round(falseAlarmRate * 1000) / 1000,
    dPrime,
    criterion,
  };
}

/**
 * Inverse Efficiency Score (Townsend & Ashby, 1978): IES = RT / Accuracy.
 * Lower values denote faster AND more accurate decision-making.
 */
export function computeInverseEfficiencyScore(rtMs: number, accuracyRatio: number): number {
  if (!Number.isFinite(rtMs) || rtMs <= 0) return 0;
  const safeAcc = clamp(Number.isFinite(accuracyRatio) ? accuracyRatio : 0.25, 0.25, 1);
  return Math.round(rtMs / safeAcc);
}

/**
 * Cowan's K visual working memory capacity estimate: K = N * (H - FA).
 * Clamped to [0, setSize].
 */
export function computeCowanK(
  setSize: number,
  hitRate: number,
  falseAlarmRate: number,
): number {
  const k = setSize * (hitRate - falseAlarmRate);
  return Math.round(clamp(k, 0, setSize) * 100) / 100;
}

/**
 * Ordinary Least Squares (OLS) slope per step for longitudinal trend / fatigue analysis.
 */
export function computeLinearSlope(values: number[]): number {
  const clean = values.filter((v) => Number.isFinite(v));
  const n = clean.length;
  if (n < 2) return 0;
  const meanX = (n - 1) / 2;
  const meanY = clean.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const dx = i - meanX;
    num += dx * (clean[i] - meanY);
    den += dx * dx;
  }
  if (den === 0) return 0;
  return Math.round((num / den) * 100) / 100;
}
