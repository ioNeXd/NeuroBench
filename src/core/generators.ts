export type StroopColorKey = 'cyan' | 'amber' | 'emerald' | 'rose';

export const STROOP_COLORS: Array<{ key: StroopColorKey; hex: string; shortcut: string }> = [
  { key: 'cyan', hex: '#06B6D4', shortcut: '1' },
  { key: 'amber', hex: '#F59E0B', shortcut: '2' },
  { key: 'emerald', hex: '#10B981', shortcut: '3' },
  { key: 'rose', hex: '#F43F5E', shortcut: '4' },
];

export interface StroopTrial {
  wordKey: StroopColorKey;
  inkKey: StroopColorKey;
  isCongruent: boolean;
}

export function generateStroopTrial(rng: () => number = Math.random): StroopTrial {
  const keys: StroopColorKey[] = ['cyan', 'amber', 'emerald', 'rose'];
  const inkKey = keys[Math.floor(rng() * keys.length)];
  // 75% incongruent for authentic cognitive interference
  const congruent = rng() < 0.25;
  if (congruent) {
    return { wordKey: inkKey, inkKey, isCongruent: true };
  }
  const others = keys.filter((k) => k !== inkKey);
  const wordKey = others[Math.floor(rng() * others.length)];
  return { wordKey, inkKey, isCongruent: false };
}

export function generateSchulteGrid(size = 5, rng: () => number = Math.random): number[] {
  const total = size * size;
  const arr = Array.from({ length: total }, (_, idx) => idx + 1);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface MathPatternQuestion {
  prompt: string;
  answer: number;
  options: number[];
  kind: 'arithmetic' | 'sequence';
}

export function generateMathPatternQuestion(
  difficulty: number,
  rng: () => number = Math.random,
): MathPatternQuestion {
  const tier = Math.max(1, Math.min(5, Math.floor(difficulty)));
  const isSequence = rng() < 0.42;
  let prompt = '';
  let answer = 0;

  if (isSequence) {
    const type = Math.floor(rng() * 3);
    if (type === 0) {
      // Arithmetic progression
      const start = Math.floor(rng() * (6 * tier)) + 2;
      const step = Math.floor(rng() * (3 + tier * 2)) + 2;
      const seq = [start, start + step, start + step * 2, start + step * 3];
      answer = start + step * 4;
      prompt = `${seq.join(' · ')} · ?`;
    } else if (type === 1) {
      // Increasing delta (+2, +4, +6, +8...)
      const start = Math.floor(rng() * 10) + 1;
      const base = Math.floor(rng() * 3) + 2;
      const a = start;
      const b = a + base;
      const c = b + base * 2;
      const d = c + base * 3;
      answer = d + base * 4;
      prompt = `${a} · ${b} · ${c} · ${d} · ?`;
    } else {
      // Alternating or doubling
      const start = Math.floor(rng() * 4) + 2;
      const seq = [start, start * 2, start * 2 + 3, (start * 2 + 3) * 2];
      answer = seq[3] + 3;
      prompt = `${seq.join(' · ')} · ?`;
    }
  } else {
    const opRoll = rng();
    if (opRoll < 0.35) {
      const a = Math.floor(rng() * (14 * tier)) + 6;
      const b = Math.floor(rng() * (12 * tier)) + 4;
      answer = a + b;
      prompt = `${a} + ${b}`;
    } else if (opRoll < 0.7) {
      const b = Math.floor(rng() * (10 * tier)) + 5;
      const a = b + Math.floor(rng() * (14 * tier)) + 3;
      answer = a - b;
      prompt = `${a} − ${b}`;
    } else {
      const a = Math.floor(rng() * (4 + tier * 2)) + 3;
      const b = Math.floor(rng() * (5 + tier)) + 3;
      answer = a * b;
      prompt = `${a} × ${b}`;
    }
  }

  const distractors = new Set<number>([answer]);
  const offsets = [-12, -9, -6, -4, -3, -2, -1, 1, 2, 3, 4, 6, 9, 12];
  let guard = 0;
  while (distractors.size < 4 && guard < 40) {
    guard++;
    const delta = offsets[Math.floor(rng() * offsets.length)];
    const candidate = answer + delta;
    if (candidate >= 0 && candidate !== answer) {
      distractors.add(candidate);
    }
  }
  while (distractors.size < 4) {
    distractors.add(answer + distractors.size + 1);
  }

  const options = Array.from(distractors);
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  return {
    prompt,
    answer,
    options,
    kind: isSequence ? 'sequence' : 'arithmetic',
  };
}

export interface PolyominoCell {
  x: number;
  y: number;
}

// Asymmetric chiral polyomino templates so mirrored != rotated
const CHIRAL_SHAPES: PolyominoCell[][] = [
  [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 2 }, { x: 1, y: 3 }],
  [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 2, y: 1 }],
  [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 2 }],
  [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 1, y: 3 }],
  [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 2, y: 3 }],
  [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }],
];

export interface MentalRotationTrial {
  baseCells: PolyominoCell[];
  baseRotationDeg: number;
  compareRotationDeg: number;
  isMirrored: boolean;
}

export function generateMentalRotationTrial(rng: () => number = Math.random): MentalRotationTrial {
  const baseCells = CHIRAL_SHAPES[Math.floor(rng() * CHIRAL_SHAPES.length)];
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];
  const baseRotationDeg = angles[Math.floor(rng() * angles.length)];
  const deltaAngles = [45, 90, 135, 180, 225, 270];
  const compareRotationDeg =
    (baseRotationDeg + deltaAngles[Math.floor(rng() * deltaAngles.length)]) % 360;
  const isMirrored = rng() < 0.5;
  return {
    baseCells,
    baseRotationDeg,
    compareRotationDeg,
    isMirrored,
  };
}

export interface NBackSequenceItem {
  cellIndex: number; // 0..8
  isTarget: boolean;
}

export function generateNBackSequence(
  length = 20,
  n = 2,
  rng: () => number = Math.random,
): NBackSequenceItem[] {
  const items: NBackSequenceItem[] = [];
  for (let i = 0; i < length; i++) {
    if (i < n) {
      items.push({ cellIndex: Math.floor(rng() * 9), isTarget: false });
      continue;
    }
    const wantTarget = rng() < 0.35;
    const prevCell = items[i - n].cellIndex;
    if (wantTarget) {
      items.push({ cellIndex: prevCell, isTarget: true });
    } else {
      let candidate = Math.floor(rng() * 9);
      if (candidate === prevCell) {
        candidate = (candidate + 1 + Math.floor(rng() * 7)) % 9;
      }
      items.push({ cellIndex: candidate, isTarget: false });
    }
  }
  return items;
}

export interface AnomalyLevel {
  gridSize: number;
  oddIndex: number;
  mode: 'shade' | 'rotation' | 'shape';
  baseHue: number;
  baseLightness: number;
  oddLightness: number;
  baseRotation: number;
  oddRotation: number;
}

export function generateAnomalyLevel(
  level: number,
  rng: () => number = Math.random,
): AnomalyLevel {
  const gridSize = level <= 2 ? 3 : level <= 6 ? 4 : level <= 12 ? 5 : 6;
  const total = gridSize * gridSize;
  const oddIndex = Math.floor(rng() * total);
  const modes: Array<'shade' | 'rotation' | 'shape'> = ['shade', 'rotation', 'shape'];
  const mode = modes[(level - 1) % modes.length];
  const hues = [190, 160, 38, 348, 215];
  const baseHue = hues[Math.floor(rng() * hues.length)];
  const baseLightness = 48;
  const deltaLight = Math.max(5, 22 - Math.floor(level * 1.1));
  const oddLightness = rng() < 0.5 ? baseLightness + deltaLight : baseLightness - deltaLight;
  const baseRotation = Math.floor(rng() * 4) * 90;
  const deltaRot = Math.max(12, 45 - Math.floor(level * 2));
  const oddRotation = baseRotation + deltaRot;

  return {
    gridSize,
    oddIndex,
    mode,
    baseHue,
    baseLightness,
    oddLightness,
    baseRotation,
    oddRotation,
  };
}

export function generateNumericString(digits: number, rng: () => number = Math.random): string {
  const safeDigits = Math.max(1, digits);
  let out = '';
  for (let i = 0; i < safeDigits; i++) {
    // Avoid leading zero so number reads naturally
    const d = i === 0 ? Math.floor(rng() * 9) + 1 : Math.floor(rng() * 10);
    out += String(d);
  }
  return out;
}
