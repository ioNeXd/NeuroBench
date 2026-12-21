import {
  PILLAR_ORDER,
  type InputFilter,
  type LocaleCode,
  type PeriodSummary,
  type PerTestPeriodStats,
  type PillarId,
  type TestAttempt,
  type TestId,
  type TimelinePoint,
  type TimeWindow,
} from './types';

export const ALL_TEST_IDS: TestId[] = [
  'visual-reaction',
  'auditory-reaction',
  'go-no-go',
  'eriksen-flanker',
  'pvt-vigilance',
  'aim-trainer',
  'tracking',
  'internal-rhythm',
  'fitts-shuttle',
  'choice-reaction',
  'visual-memory',
  'sequence-memory',
  'number-memory',
  'verbal-memory',
  'change-detection',
  'schulte-table',
  'anomaly-detection',
  'mental-rotation',
  'trail-making-b',
  'simon-task',
  'stroop',
  'math-patterns',
  'n-back',
  'wisconsin-sort',
  'matrix-reasoning',
  'chimp-test',
  'typing-speed',
  'digit-symbol',
  'tower-of-london',
  'backward-span',
];

const LOWER_IS_BETTER_SET = new Set<TestId>([
  'visual-reaction',
  'auditory-reaction',
  'pvt-vigilance',
  'aim-trainer',
  'internal-rhythm',
  'choice-reaction',
  'schulte-table',
  'trail-making-b',
]);

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function getDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function computeStreakDays(attempts: TestAttempt[], now: Date = new Date()): number {
  if (attempts.length === 0) return 0;
  const activeDays = new Set<string>();
  for (const a of attempts) {
    const d = new Date(a.timestamp);
    if (!Number.isNaN(d.getTime())) {
      activeDays.add(getDateKey(d));
    }
  }
  let cursor = startOfDay(now);
  const todayKey = getDateKey(cursor);
  if (!activeDays.has(todayKey)) {
    cursor = addDays(cursor, -1);
    if (!activeDays.has(getDateKey(cursor))) {
      return 0;
    }
  }
  let streak = 0;
  while (activeDays.has(getDateKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function getWindowBounds(window: TimeWindow, now: Date): {
  currentStart: Date;
  previousStart: Date;
} {
  const todayStart = startOfDay(now);
  switch (window) {
    case 'daily':
      return {
        currentStart: todayStart,
        previousStart: addDays(todayStart, -1),
      };
    case 'weekly':
      return {
        currentStart: addDays(todayStart, -6),
        previousStart: addDays(todayStart, -13),
      };
    case 'monthly':
      return {
        currentStart: addDays(todayStart, -29),
        previousStart: addDays(todayStart, -59),
      };
    case 'annual': {
      const currentStart = new Date(now.getFullYear(), now.getMonth() - 11, 1, 0, 0, 0, 0);
      const previousStart = new Date(now.getFullYear() - 1, now.getMonth() - 11, 1, 0, 0, 0, 0);
      return { currentStart, previousStart };
    }
  }
}

function computePillarAverages(attempts: TestAttempt[]): Record<PillarId, number | null> {
  const buckets: Record<PillarId, number[]> = {
    reflex: [],
    motor: [],
    memory: [],
    perception: [],
    logic: [],
    processing: [],
  };
  for (const a of attempts) {
    if (buckets[a.pillar]) {
      buckets[a.pillar].push(a.normalizedScore);
    }
  }
  const result = {} as Record<PillarId, number | null>;
  for (const pillar of PILLAR_ORDER) {
    const list = buckets[pillar];
    result[pillar] =
      list.length > 0
        ? round1(list.reduce((sum, n) => sum + n, 0) / list.length)
        : null;
  }
  return result;
}

function computeOverallFromPillars(
  pillarAverages: Record<PillarId, number | null>,
): number | null {
  const active = PILLAR_ORDER.map((p) => pillarAverages[p]).filter(
    (v): v is number => v !== null,
  );
  if (active.length === 0) return null;
  return round1(active.reduce((sum, n) => sum + n, 0) / active.length);
}

function buildTimeline(
  attempts: TestAttempt[],
  window: TimeWindow,
  now: Date,
  locale: LocaleCode,
): TimelinePoint[] {
  const intlLocale = locale === 'pt-BR' ? 'pt-BR' : 'en-US';
  const todayStart = startOfDay(now);

  if (window === 'daily') {
    // 6 four-hour blocks across today (00h, 04h, 08h, 12h, 16h, 20h)
    const buckets: Array<{ label: string; scores: number[] }> = [
      { label: '00h', scores: [] },
      { label: '04h', scores: [] },
      { label: '08h', scores: [] },
      { label: '12h', scores: [] },
      { label: '16h', scores: [] },
      { label: '20h', scores: [] },
    ];
    for (const a of attempts) {
      const d = new Date(a.timestamp);
      const idx = Math.min(5, Math.floor(d.getHours() / 4));
      buckets[idx].scores.push(a.normalizedScore);
    }
    return buckets.map((b, i) => ({
      key: `h-${i}`,
      label: b.label,
      count: b.scores.length,
      average:
        b.scores.length > 0
          ? round1(b.scores.reduce((s, n) => s + n, 0) / b.scores.length)
          : null,
    }));
  }

  if (window === 'weekly') {
    const days: Array<{ key: string; label: string; scores: number[] }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(todayStart, -i);
      const label = d.toLocaleDateString(intlLocale, { weekday: 'short' }).replace('.', '');
      days.push({ key: getDateKey(d), label, scores: [] });
    }
    const map = new Map(days.map((d) => [d.key, d]));
    for (const a of attempts) {
      const k = getDateKey(new Date(a.timestamp));
      const target = map.get(k);
      if (target) target.scores.push(a.normalizedScore);
    }
    return days.map((d) => ({
      key: d.key,
      label: d.label,
      count: d.scores.length,
      average:
        d.scores.length > 0
          ? round1(d.scores.reduce((s, n) => s + n, 0) / d.scores.length)
          : null,
    }));
  }

  if (window === 'monthly') {
    // 6 five-day buckets across last 30 days
    const points: TimelinePoint[] = [];
    for (let b = 0; b < 6; b++) {
      const start = addDays(todayStart, -29 + b * 5);
      const end = addDays(start, 4);
      const endTime = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999).getTime();
      const startTime = start.getTime();
      const scores = attempts
        .filter((a) => {
          const t = new Date(a.timestamp).getTime();
          return t >= startTime && t <= endTime;
        })
        .map((a) => a.normalizedScore);
      const label = `${String(start.getDate()).padStart(2, '0')}/${String(start.getMonth() + 1).padStart(2, '0')}`;
      points.push({
        key: `m-${b}`,
        label,
        count: scores.length,
        average:
          scores.length > 0
            ? round1(scores.reduce((s, n) => s + n, 0) / scores.length)
            : null,
      });
    }
    return points;
  }

  // Annual: last 12 calendar months
  const months: Array<{ key: string; label: string; scores: number[] }> = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString(intlLocale, { month: 'short' }).replace('.', '');
    months.push({ key, label, scores: [] });
  }
  const map = new Map(months.map((m) => [m.key, m]));
  for (const a of attempts) {
    const d = new Date(a.timestamp);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const target = map.get(key);
    if (target) target.scores.push(a.normalizedScore);
  }
  return months.map((m) => ({
    key: m.key,
    label: m.label,
    count: m.scores.length,
    average:
      m.scores.length > 0
        ? round1(m.scores.reduce((s, n) => s + n, 0) / m.scores.length)
        : null,
  }));
}

export function computePeriodSummary(
  allAttempts: TestAttempt[],
  window: TimeWindow,
  inputFilter: InputFilter = 'all',
  locale: LocaleCode = 'pt-BR',
  now: Date = new Date(),
): PeriodSummary {
  const filteredByInput =
    inputFilter === 'all'
      ? allAttempts
      : allAttempts.filter((a) => a.inputProfile === inputFilter);

  const { currentStart, previousStart } = getWindowBounds(window, now);
  const currentStartMs = currentStart.getTime();
  const previousStartMs = previousStart.getTime();
  const nowMs = now.getTime();

  const currentAttempts: TestAttempt[] = [];
  const previousAttempts: TestAttempt[] = [];

  for (const a of filteredByInput) {
    const t = new Date(a.timestamp).getTime();
    if (Number.isNaN(t)) continue;
    if (t >= currentStartMs && t <= nowMs + 60000) {
      currentAttempts.push(a);
    } else if (t >= previousStartMs && t < currentStartMs) {
      previousAttempts.push(a);
    }
  }

  const pillarAverages = computePillarAverages(currentAttempts);
  const previousPillarAverages = computePillarAverages(previousAttempts);
  const overallAverage = computeOverallFromPillars(pillarAverages);
  const previousOverallAverage = computeOverallFromPillars(previousPillarAverages);
  const deltaOverall =
    overallAverage !== null && previousOverallAverage !== null
      ? round1(overallAverage - previousOverallAverage)
      : null;

  const perTest = {} as Record<TestId, PerTestPeriodStats>;
  let activeTestsCount = 0;

  for (const testId of ALL_TEST_IDS) {
    const curr = currentAttempts.filter((a) => a.testId === testId);
    const prev = previousAttempts.filter((a) => a.testId === testId);
    const allForTest = filteredByInput.filter((a) => a.testId === testId);
    const lowerIsBetter = LOWER_IS_BETTER_SET.has(testId);

    if (curr.length > 0) activeTestsCount++;

    const averageRaw =
      curr.length > 0
        ? round1(curr.reduce((s, a) => s + a.rawValue, 0) / curr.length)
        : null;
    const averageScore =
      curr.length > 0
        ? round1(curr.reduce((s, a) => s + a.normalizedScore, 0) / curr.length)
        : null;
    const previousAverageScore =
      prev.length > 0
        ? round1(prev.reduce((s, a) => s + a.normalizedScore, 0) / prev.length)
        : null;

    let bestRaw: number | null = null;
    let bestScore: number | null = null;
    if (allForTest.length > 0) {
      bestRaw = allForTest.reduce(
        (best, a) =>
          lowerIsBetter ? Math.min(best, a.rawValue) : Math.max(best, a.rawValue),
        allForTest[0].rawValue,
      );
      bestScore = allForTest.reduce(
        (best, a) => Math.max(best, a.normalizedScore),
        allForTest[0].normalizedScore,
      );
    }

    perTest[testId] = {
      testId,
      count: curr.length,
      averageRaw,
      averageScore,
      bestRaw,
      bestScore,
      previousAverageScore,
      deltaScore:
        averageScore !== null && previousAverageScore !== null
          ? round1(averageScore - previousAverageScore)
          : null,
    };
  }

  let bestPillar: PillarId | null = null;
  let bestPillarScore = -1;
  for (const p of PILLAR_ORDER) {
    const score = pillarAverages[p];
    if (score !== null && score > bestPillarScore) {
      bestPillarScore = score;
      bestPillar = p;
    }
  }

  return {
    window,
    totalAttempts: currentAttempts.length,
    activeTestsCount,
    overallAverage,
    previousOverallAverage,
    deltaOverall,
    pillarAverages,
    previousPillarAverages,
    timeline: buildTimeline(currentAttempts, window, now, locale),
    perTest,
    streakDays: computeStreakDays(filteredByInput, now),
    bestPillar,
  };
}
