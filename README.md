<p align="center">
  <img src="./public/favicon.svg" alt="NeuroBench Emblem" width="76" height="76" />
</p>

<h1 align="center">NeuroBench</h1>

<p align="center">
  <strong>Precision Cognitive Benchmark Laboratory</strong><br />
  30 peer-reviewed cognitive, motor, memory, perception, logic, and processing benchmarks — 100% static, bilingual (<code>pt-BR</code> / <code>en-US</code>), WCAG 2.2 accessible, and ready for GitHub Pages.
</p>

<p align="center">
  <a href="#cognitive-battery-30-tests--6-pillars">30 Benchmarks</a> •
  <a href="#themes-typography--accessibility">4 Themes &amp; Accessibility</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="./ARCHITECTURE.md">Architecture</a> •
  <a href="./DESIGN_SYSTEM.md">Design System</a> •
  <a href="./CONTRIBUTING.md">Contributing</a> •
  <a href="./CONTRIBUTING_I18N.md">Translations</a>
</p>

---

## Overview

**NeuroBench** is a high-precision, zero-backend cognitive laboratory designed to benchmark human mental performance across **6 balanced cognitive pillars (5 tests each = 30 modules)**. It pairs calibrated psychophysical tasks inspired by clinical and experimental neuropsychology (Donders, Dinges & Powell, Hick & Hyman, Stroop, Corsi, Fitts, Luck & Vogel, Cowan, Simon, Raven, Reitan, Berg, Wechsler, Shallice, Eriksen, Shepard & Metzler) with peer-reviewed psychometric scoring (Median/MAD, IIV, Signal Detection Theory $d'$, Inverse Efficiency Score, Cowan's $K$), a Swiss-inspired laboratory interface, procedural Web Audio feedback, and client-side longitudinal telemetry.

### Key Highlights

- **30 Modular Cognitive Tests**: Lazily loaded (`React.lazy`) from a single plugin registry (`src/tests/registry.ts`). Adding a new test requires zero changes to the Hub, Radar, Evolution, Circuit, or PNG Share Card views.
- **Individual Play + Circuit Modes**: Play any test freely or run the **6-Pillar Standard Circuit** (~4 min) or **30-Test Full Battery** (~22 min).
- **Central Analytics Hub**: Normalizes every metric onto a calibrated `0–100` scale, computes a global **NeuroBench Index**, renders a 6-axis **Hexagonal Cognitive Radar**, and tracks longitudinal progress across **Daily, Weekly, Monthly, and Annual** windows.
- **100% Static Hybrid Persistence**: Account profile, theme, font mode, language, and rolling performance snapshots are saved via **Cookie + `localStorage`** hybrid storage (with CHIPS `SameSite=None; Secure; Partitioned` support for HTTPS embeds) plus portable JSON export/import and a **1200×630 PNG Share Card**.
- **Adaptive Device Layouts**: Purpose-built spatial ergonomics for **Mobile (`< 768px`)**, **Tablet / Laptop (`768px–1279px`)**, and **Desktop PC (`>= 1280px`)**.
- **4 Calibrated Themes + Hyperlegible Mode**: Switch effortlessly between **Obsidian Lab**, **Daylight Clinical**, **Amber Telemetry**, and **High Contrast AAA (7:1+)**, and toggle **Atkinson Hyperlegible** typography from the Braille Institute.
- **Procedural Audio Engine**: Zero external audio files — every cue, hit, miss, and auditory reaction tone is synthesized cleanly via the Web Audio API with full mute toggle.
- **Bilingual + Community i18n**: Built-in `pt-BR` and `en-US` with automated Vitest parity tests and a GitHub PR template for community translations.

---

## Cognitive Battery (30 Tests · 6 Pillars)

| Pillar | Benchmark | Metric | Circuit | Scientific Basis |
| :--- | :--- | :--- | :---: | :--- |
| **1. Reflex & Inhibition** | Visual Reaction | `ms` (median, lower is better) | Standard | Donders (1868) |
| | Auditory Reaction | `ms` (median, lower is better) | Full | Welford (1980) |
| | Go / No-Go | `pts` + SDT `d'` | Full | Donders C-Task |
| | Eriksen Flanker | `pts` + median conflict cost | Full | Eriksen & Eriksen (1974) |
| | Psychomotor Vigilance (PVT) | `ms` + lapses `>500ms` | Full | Dinges & Powell (1985) |
| **2. Motor Coordination** | Aim Trainer | `ms/target` | Standard | ISO 9241-411 |
| | Precision Tracking | `% on target` | Full | Pursuit Rotor |
| | Internal Rhythm | `ms error` | Full | Wing & Kristofferson (1973) |
| | Fitts's Shuttle | `bits/s` | Full | Fitts (1954) |
| | 4-Choice Reaction | `ms` + IES | Full | Hick (1952) · Hyman (1953) |
| **3. Memory** | Visual Memory | `level` | Standard | CANTAB PAL / Pattern |
| | Sequence Memory | `steps` | Full | Corsi (1972) |
| | Number Memory | `digits` | Full | Miller (1956) · WAIS Span |
| | Verbal Memory | `words` + SDT `d'` | Full | Recognition Memory |
| | Change Detection | `Cowan's K` + SDT `d'` | Full | Luck & Vogel (1997) · Cowan (2001) |
| **4. Visual Perception** | Schulte Table | `s` (lower is better) | Standard | Schulte Perceptual Grid |
| | Anomaly Detection | `level` | Full | Treisman Pop-Out Search |
| | Mental Rotation | `pts` | Full | Shepard & Metzler (1971) |
| | Trail Making B | `s` (lower is better) | Full | Reitan (1958) TMT-B |
| | Simon Spatial Conflict | `pts` + Simon cost + IES | Full | Simon & Rudell (1967) |
| **5. Logic & Working Memory** | Stroop Effect | `pts` + IES | Standard | Stroop (1935) |
| | Math & Patterns | `pts` | Full | Fluid Reasoning |
| | N-Back (2-Back) | `%` + SDT `d'` | Full | Kirchner (1958) |
| | Wisconsin Card Sort | `pts` | Full | Berg (1948) WCST |
| | Progressive Matrices | `pts` (0–10) | Full | Raven (1938) RPM |
| **6. Writing & Processing** | Typing Speed | `WPM` | Standard | Motor Lexical Speed |
| | Chimp Test | `numbers` | Full | Inoue & Matsuzawa (2007) |
| | Digit-Symbol Coding | `pts` | Full | Wechsler WAIS (DSST) |
| | Tower of London | `% efficiency` (BFS optimal) | Full | Shallice (1982) ToL |
| | Backward Digit Span | `digits` (reverse) | Full | Wechsler WAIS-IV |

---

## Themes, Typography & Accessibility

NeuroBench is built around semantic CSS tokens (`src/index.css`) and WCAG 2.2 AA/AAA guidelines:

- **Obsidian Lab** *(default)*: Anti-halation dark slate (`#080B12`) + calibrated cyan (`#06B6D4`) following ISO 9241-300 dark ergonomics.
- **Daylight Clinical**: Crisp Swiss clinical light (`#F4F7FA` / `#FFFFFF`) + deep cobalt (`#0284C7`) for sunlit offices and mobile outdoor readability.
- **Amber Telemetry**: Warm low-blue-light dark canvas (`#0C0A09`) + oscilloscope amber (`#F59E0B`) for late-night sessions.
- **High Contrast AAA**: Pure black canvas (`#000000`), `#FFFFFF` ink, and sky-blue focus rings (`#38BDF8`) exceeding **7:1 contrast**.
- **Typography Modes**:
  - **Lab Precision**: `Plus Jakarta Sans` (UI) + `JetBrains Mono` (`tabular-nums` for jitter-free timers & metrics).
  - **Atkinson Hyperlegible**: Braille Institute typeface engineered to disambiguate `I / l / 1` and `O / 0` for maximum legibility.
- **Accessibility Features**: Skip-to-main-content landmark (`#main-content`), descriptive `aria-label` / `aria-pressed` / `aria-current` / `aria-live` semantics, keyboard-focusable SVG chart points, semantic `<th scope="col">` tables, and full `prefers-reduced-motion` support.

---

## Quick Start

### Prerequisites
- Node.js `>= 20`
- npm `>= 10`

### Local Development

```bash
# Install dependencies
npm install

# Start Vite dev server on http://localhost:3000
npm run dev
```

### Verification & Production Build

```bash
# TypeScript static typecheck
npm run lint

# Run Vitest unit & i18n parity test suite
npm test

# Build optimized static bundle into dist/
npm run build

# Preview the production bundle locally
npm run preview
```

### Static Deployment (GitHub Actions + GitHub Pages)

The repository includes `.github/workflows/ci-deploy.yml`, which automatically runs:
1. Dependency install (`npm ci` when `package-lock.json` is present, or `npm install` fallback)
2. `npm run lint`
3. `npm test`
4. `npm run build` (with `BASE_PATH=./` configured for GitHub Pages subpath deployments)
5. Deployment of `dist/` to **GitHub Pages** on pushes to `main`.

---

## Documentation Map

| Document | Purpose |
| :--- | :--- |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Plugin registry, lazy chunking, cookie + `localStorage` vault, scoring math, audio engine, and responsive layout system |
| [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) | Academic HCI foundations, exact color tokens across all 4 themes, typography rules, and WCAG 2.2 checklist |
| [`CONTRIBUTING.md`](./CONTRIBUTING.md) | How to add new cognitive tests, coding & accessibility standards, and pull request workflow |
| [`CONTRIBUTING_I18N.md`](./CONTRIBUTING_I18N.md) | Step-by-step guide for contributing new languages with automated parity checks |
| [`SECURITY.md`](./SECURITY.md) | Privacy-by-design static guarantees, local storage boundaries, and vulnerability reporting |
| [`CHANGELOG.md`](./CHANGELOG.md) | Version history and release notes |

---

## License

Apache-2.0 — see file headers and repository license configuration.
