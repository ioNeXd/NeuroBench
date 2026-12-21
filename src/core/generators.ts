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
export const CHIRAL_SHAPES: PolyominoCell[][] = [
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

// ============================================================================
// Simon Spatial Interference Generator (Simon & Rudell, 1967)
// ============================================================================
export interface SimonTrial {
  id: number;
  correctSide: 'left' | 'right'; // Determined by color/symbol identity (cyan=left, amber=right)
  displaySide: 'left' | 'right'; // Spatial location on screen
  isCongruent: boolean;
}

export function generateSimonTrial(id: number, rng: () => number = Math.random): SimonTrial {
  const correctSide: 'left' | 'right' = rng() < 0.5 ? 'left' : 'right';
  const isCongruent = rng() < 0.5;
  const displaySide: 'left' | 'right' = isCongruent
    ? correctSide
    : correctSide === 'left'
      ? 'right'
      : 'left';
  return { id, correctSide, displaySide, isCongruent };
}

// ============================================================================
// Luck-Vogel Change Detection Generator (Luck & Vogel, 1997; Cowan, 2001)
// ============================================================================
export const CHANGE_PALETTE = [
  '#06B6D4', // Cyan
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#F43F5E', // Rose
  '#A78BFA', // Violet
  '#38BDF8', // Sky
] as const;

export interface ChangeToken {
  slotIndex: number; // 0..15 in a 4x4 spatial array
  colorIdx: number; // index into CHANGE_PALETTE
}

export interface ChangeDetectionTrial {
  id: number;
  setSize: number;
  studyTokens: ChangeToken[];
  probeTokens: ChangeToken[];
  hasChanged: boolean;
  changedSlot: number | null;
}

export function generateChangeDetectionTrial(
  id: number,
  setSize: number,
  rng: () => number = Math.random,
): ChangeDetectionTrial {
  const clampedSize = Math.max(3, Math.min(6, setSize));
  const slots = Array.from({ length: 16 }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  const chosenSlots = slots.slice(0, clampedSize);
  const studyTokens: ChangeToken[] = chosenSlots.map((slotIndex) => ({
    slotIndex,
    colorIdx: Math.floor(rng() * CHANGE_PALETTE.length),
  }));

  const hasChanged = rng() < 0.5;
  const probeTokens = studyTokens.map((t) => ({ ...t }));
  let changedSlot: number | null = null;

  if (hasChanged) {
    const targetIdx = Math.floor(rng() * clampedSize);
    const oldColor = probeTokens[targetIdx].colorIdx;
    const altColors = CHANGE_PALETTE.map((_, idx) => idx).filter((c) => c !== oldColor);
    probeTokens[targetIdx].colorIdx = altColors[Math.floor(rng() * altColors.length)];
    changedSlot = probeTokens[targetIdx].slotIndex;
  }

  return {
    id,
    setSize: clampedSize,
    studyTokens,
    probeTokens,
    hasChanged,
    changedSlot,
  };
}

// ============================================================================
// Raven-Style 3x3 Progressive Geometric Matrix Generator (Raven, 1938)
// ============================================================================
export type MatrixShape = 'circle' | 'triangle' | 'square' | 'diamond';
export type MatrixFill = 'solid' | 'outline' | 'striped';

export interface MatrixCellSpec {
  shape: MatrixShape;
  count: 1 | 2 | 3;
  rotationDeg: number; // 0, 90, 180, 270
  fill: MatrixFill;
}

export interface RavenMatrixPuzzle {
  id: number;
  grid: Array<MatrixCellSpec | null>; // 9 entries; index 8 is null (missing bottom-right)
  options: MatrixCellSpec[]; // 4 distinct choices
  correctOptionIndex: number; // 0..3
  ruleTag: 'latin-shape-count' | 'rotation-progression' | 'fill-count-shift';
}

const MATRIX_SHAPES: MatrixShape[] = ['circle', 'triangle', 'square', 'diamond'];
const MATRIX_FILLS: MatrixFill[] = ['solid', 'outline', 'striped'];

function matrixCellKey(c: MatrixCellSpec): string {
  return `${c.shape}|${c.count}|${c.rotationDeg}|${c.fill}`;
}

export function generateRavenMatrixPuzzle(
  difficulty: number,
  rng: () => number = Math.random,
): RavenMatrixPuzzle {
  const ruleIdx = (Math.max(1, difficulty) - 1) % 3;
  const shapesShuffled = [...MATRIX_SHAPES];
  for (let i = shapesShuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shapesShuffled[i], shapesShuffled[j]] = [shapesShuffled[j], shapesShuffled[i]];
  }
  const s3 = shapesShuffled.slice(0, 3);
  const f3 = [...MATRIX_FILLS];
  for (let i = f3.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [f3[i], f3[j]] = [f3[j], f3[i]];
  }

  const cells: MatrixCellSpec[] = [];
  let ruleTag: RavenMatrixPuzzle['ruleTag'] = 'latin-shape-count';

  if (ruleIdx === 0) {
    // Rule 1: Latin square of shapes across rows/cols + count increments across columns (1, 2, 3) + fill per row
    ruleTag = 'latin-shape-count';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        cells.push({
          shape: s3[(r + c) % 3],
          count: ((c % 3) + 1) as 1 | 2 | 3,
          rotationDeg: 0,
          fill: f3[r],
        });
      }
    }
  } else if (ruleIdx === 1) {
    // Rule 2: Directional rotation progression (+90 deg per col, +90 deg per row) + shape per row + Latin fill
    ruleTag = 'rotation-progression';
    const orientable: MatrixShape[] = ['triangle', 'square', 'diamond'];
    const baseRot = Math.floor(rng() * 4) * 90;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        cells.push({
          shape: orientable[r],
          count: (((r + c) % 3) + 1) as 1 | 2 | 3,
          rotationDeg: (baseRot + r * 90 + c * 90) % 360,
          fill: f3[(r + c) % 3],
        });
      }
    }
  } else {
    // Rule 3: Dual Latin square (shape & fill shift opposite directions) + count shifts diagonally
    ruleTag = 'fill-count-shift';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        cells.push({
          shape: s3[(r + c) % 3],
          count: (((2 * r + c) % 3) + 1) as 1 | 2 | 3,
          rotationDeg: ((r * 90) % 360),
          fill: f3[(r + 2 * c) % 3],
        });
      }
    }
  }

  const answer = cells[8];
  const grid: Array<MatrixCellSpec | null> = [...cells.slice(0, 8), null];

  // Build 3 plausible distractors that differ on 1 or 2 dimensions
  const seen = new Set<string>([matrixCellKey(answer)]);
  const options: MatrixCellSpec[] = [answer];

  const candidateMutators: Array<() => MatrixCellSpec> = [
    () => ({ ...answer, shape: s3[(s3.indexOf(answer.shape) + 1) % 3] }),
    () => ({ ...answer, count: ((answer.count % 3) + 1) as 1 | 2 | 3 }),
    () => ({ ...answer, fill: f3[(f3.indexOf(answer.fill) + 1) % 3] }),
    () => ({ ...answer, rotationDeg: (answer.rotationDeg + 90) % 360 }),
    () => ({
      ...answer,
      shape: s3[(s3.indexOf(answer.shape) + 2) % 3],
      count: (((answer.count + 1) % 3) + 1) as 1 | 2 | 3,
    }),
    () => ({
      ...answer,
      fill: f3[(f3.indexOf(answer.fill) + 2) % 3],
      count: ((answer.count % 3) + 1) as 1 | 2 | 3,
    }),
  ];

  for (const mutate of candidateMutators) {
    if (options.length >= 4) break;
    const cand = mutate();
    const k = matrixCellKey(cand);
    if (!seen.has(k)) {
      seen.add(k);
      options.push(cand);
    }
  }

  // Shuffle options and locate answer index
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  const correctOptionIndex = options.findIndex((o) => matrixCellKey(o) === matrixCellKey(answer));

  return {
    id: difficulty,
    grid,
    options,
    correctOptionIndex,
    ruleTag,
  };
}

// ============================================================================
// Hick-Hyman 4-Choice Reaction Sequence Generator (Hick, 1952; Hyman, 1953)
// ============================================================================
export function generateChoiceSequence(
  length = 16,
  choices = 4,
  rng: () => number = Math.random,
): number[] {
  const seq: number[] = [];
  for (let i = 0; i < length; i++) {
    let next = Math.floor(rng() * choices);
    // Avoid immediate triple repeats while keeping balanced unpredictability
    if (i >= 2 && seq[i - 1] === next && seq[i - 2] === next) {
      next = (next + 1 + Math.floor(rng() * (choices - 1))) % choices;
    }
    seq.push(next);
  }
  return seq;
}

// ============================================================================
// Exact BFS Shortest-Path Solver for Tower of London Verification
// ============================================================================
export function solveTowerOfLondonOptimalMoves(
  start: [string[], string[], string[]],
  goal: [string[], string[], string[]],
  capacities: [number, number, number] = [3, 2, 1],
): number {
  const serialize = (p: [string[], string[], string[]]) =>
    `${p[0].join('')}|${p[1].join('')}|${p[2].join('')}`;
  const goalKey = serialize(goal);
  const startKey = serialize(start);
  if (startKey === goalKey) return 0;

  const visited = new Set<string>([startKey]);
  const queue: Array<{ state: [string[], string[], string[]]; dist: number }> = [
    { state: [[...start[0]], [...start[1]], [...start[2]]], dist: 0 },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (let from = 0; from < 3; from++) {
      if (current.state[from].length === 0) continue;
      for (let to = 0; to < 3; to++) {
        if (from === to || current.state[to].length >= capacities[to]) continue;
        const next: [string[], string[], string[]] = [
          [...current.state[0]],
          [...current.state[1]],
          [...current.state[2]],
        ];
        const bead = next[from].pop()!;
        next[to].push(bead);
        const key = serialize(next);
        if (key === goalKey) return current.dist + 1;
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ state: next, dist: current.dist + 1 });
        }
      }
    }
  }
  return -1;
}
