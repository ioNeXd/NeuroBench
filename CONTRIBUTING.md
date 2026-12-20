# Contributing to NeuroBench

Thank you for helping grow **NeuroBench**! Contributions of new cognitive benchmarks, accessibility improvements, performance optimizations, bug fixes, and new languages are welcome.

> Looking to add a new language translation? See [`CONTRIBUTING_I18N.md`](./CONTRIBUTING_I18N.md) for the dedicated 5-step localization guide.

---

## 1. Local Setup

```bash
git clone <your-fork-url>
cd neurobench
npm install
npm run dev
```

Before opening any Pull Request, verify all checks pass locally:

```bash
npm run lint   # TypeScript type-check (tsc --noEmit)
npm test       # Vitest unit, scoring, storage & i18n parity suite
npm run build  # Static Vite production bundle
```

---

## 2. How to Add a New Cognitive Benchmark (4 Steps)

NeuroBench uses a single plugin registry so new benchmarks automatically appear in the Hub, Radar, Evolution views, and Share Card.

### Step 1 — Register the `TestId` and Scoring Curve
1. Add your new test ID string literal to `TestId` in `src/core/types.ts`.
2. Add a calibrated normalization curve (`0–100`) and raw metric formatter for your test in `src/core/scoring.ts`.
3. Add a unit test case in `src/tests/unit/scoring.test.ts` verifying monotonicity and boundary clamping (`0` to `100`).

### Step 2 — Build the Game Component
Create `src/tests/games/YourNewTest.tsx` implementing `GameArenaProps`:

```tsx
import type { GameArenaProps } from '../../core/types';

export default function YourNewTest({
  onComplete,
  onProgress,
  audioEnabled,
  deviceProfile,
}: GameArenaProps) {
  // Call onProgress({ label, current, total }) during the run
  // Call onComplete({ rawValue, accuracy, details }) when finished
}
```

Design & quality expectations for new benchmarks:
- **Deterministic & Fair**: Prefer `performance.now()` over `Date.now()` for reaction/motor timings.
- **Responsive Across All 3 Profiles**: Works cleanly with touch on Mobile (`>= 44×44px` tap targets) and keyboard/mouse on Desktop.
- **Audio Feedback**: Use helpers from `src/core/audio.ts` and respect `audioEnabled`.
- **Accessibility**: Provide `aria-label` on icon-only controls, `aria-live="polite"` on dynamic status prompts, and keyboard shortcuts where appropriate.

### Step 3 — Add Translations
Add the test's `title`, `shortDesc`, `instructions`, and any game-specific strings to **every** locale dictionary under `src/core/i18n/` (`en-US.ts`, `pt-BR.ts`, and any community locales).

### Step 4 — Register in `src/tests/registry.ts`
Add one `defineTest({ ... })` block with `pillar`, `higherIsBetter`, `unitKey`, `durationSeconds`, `inStandardCircuit`, `inputSupport`, `citation`, and lazy `loader`.

---

## 3. UI & Code Standards

- **Theme Tokens**: Use semantic CSS variables (`var(--bg-canvas)`, `var(--surface-1)`, `var(--text-primary)`, `var(--accent-primary)`) rather than hardcoded hex colors so all 4 themes (`obsidian`, `clinical`, `amber`, `high-contrast`) render with proper WCAG contrast.
- **No External Runtime Dependencies**: Keep NeuroBench 100% static — do not require backend databases, third-party trackers, or external audio/image CDNs.
- **Tabular Numerals**: Apply `tabular-nums` on every live timer, score, delta, and table column.
- **Clean TypeScript**: Avoid `any`; export typed interfaces from `src/core/types.ts`.

---

## 4. Pull Request Checklist

- [ ] `npm run lint` passes with zero errors
- [ ] `npm test` passes (including i18n parity and registry balance checks)
- [ ] `npm run build` succeeds cleanly
- [ ] Tested visually across **Obsidian**, **Daylight Clinical**, **Amber Telemetry**, and **High Contrast AAA** themes
- [ ] Tested with keyboard navigation (`Tab`, `Enter`, `Space`) and screen-reader labels (`aria-label`)
- [ ] Updated `CHANGELOG.md` under `[Unreleased]` for notable features or fixes
