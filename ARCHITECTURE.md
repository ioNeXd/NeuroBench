# NeuroBench Architecture

NeuroBench is architected as a **100% static Single-Page Application (SPA)** powered by React 19, TypeScript, Vite 8, and Tailwind CSS v4. Every benchmark, chart, sound synthesizer, and share card generator executes entirely in the browser with zero server runtime dependencies.

---

## 1. Directory Topology

```text
├── public/
│   └── favicon.svg                 # Static vector emblem served at ./favicon.svg
├── .github/
│   ├── workflows/ci-deploy.yml     # CI (lint + Vitest + build) & GitHub Pages deploy
│   └── PULL_REQUEST_TEMPLATE/
│       └── add_language.md         # Community i18n PR checklist
├── src/
│   ├── components/                 # Shared shell, logo, radar, evolution chart, arena HUD
│   │   ├── AppShell.tsx            # Adaptive Mobile / Tablet / Desktop chrome + Skip Link
│   │   ├── ArenaShell.tsx          # Unified test stage, countdown, audio, HUD & result view
│   │   ├── EvolutionChart.tsx      # Interactive SVG temporal line chart (keyboard-accessible)
│   │   ├── NeuroBenchLogo.tsx      # Calibrated hexagonal prism SVG emblem
│   │   └── RadarChart.tsx          # 6-pillar hexagonal cognitive radar
│   ├── core/                       # Pure TypeScript domain logic (framework-agnostic)
│   │   ├── analytics.ts            # Daily / Weekly / Monthly / Annual aggregations
│   │   ├── audio.ts                # Procedural Web Audio API synthesizer
│   │   ├── cardGenerator.ts        # Offscreen HTML5 Canvas 1200×630 PNG export
│   │   ├── generators.ts           # Deterministic trial/puzzle generators + ToL BFS solver
│   │   ├── psychometrics.ts        # Median/MAD, IIV, SDT d'/c, IES, Cowan's K, OLS trend
│   │   ├── scoring.ts              # 30 test normalization curves (raw metric -> 0..100)
│   │   ├── storage.ts              # Hybrid Cookie + localStorage persistence vault
│   │   ├── types.ts                # Canonical TypeScript contracts
│   │   └── i18n/                   # Strictly typed locale dictionaries & parity helpers
│   ├── hooks/
│   │   ├── useBenchmarkStore.tsx   # Global store (sessions, account, theme, font, audio)
│   │   └── useDeviceProfile.ts     # Mobile / Tablet / Desktop + pointer/touch detection
│   ├── tests/
│   │   ├── registry.ts             # Single source of truth for all 30 cognitive modules
│   │   ├── games/                  # 30 lazy-loaded benchmark components
│   │   └── unit/                   # Vitest unit, math-proof & i18n parity tests
│   └── views/                      # HubView, CircuitView, EvolutionView, AccountView
```

---

## 2. Modular Benchmark Plugin System

All 30 cognitive tests live in a single declarative registry (`src/tests/registry.ts`). Each entry is registered with `defineTest(...)`, which binds:

- `id`: Unique `TestId` union key.
- `pillar`: One of the 6 pillars (`reflex`, `motor`, `memory`, `perception`, `logic`, `processing`).
- `higherIsBetter` & `unitKey`: Formatting and improvement direction.
- `durationSeconds` & `inStandardCircuit`: Metadata for duration estimates and the 6-pillar Standard Circuit.
- `inputSupport`: `'universal' | 'pointer-favored' | 'keyboard-favored'` for honest hardware advisory tags.
- `citation`: Peer-reviewed neuropsychological paradigm reference.
- `loader`: Dynamic `() => import('./games/...')` wrapped in `React.lazy` for automatic per-game code splitting, plus hover/focus prefetching via `preloadTestModule(id)`.

Because `HubView`, `CircuitView`, `EvolutionView`, `RadarChart`, `analytics.ts`, and `cardGenerator.ts` all derive their lists dynamically from `TEST_REGISTRY`, registering a new test automatically propagates across the entire application.

---

## 3. Scoring & Temporal Analytics Engine

### Calibration (`src/core/scoring.ts`)
Raw metrics differ dramatically across paradigms (milliseconds, WPM, bits/sec, digits recalled, percentage accuracy). Each test defines a calibrated piecewise/clamped curve that maps a raw score to a normalized `0–100` score and an estimated percentile band (`1–99`).

### Aggregations (`src/core/analytics.ts`)
- **Pillar Score**: Average of the user's best/latest calibrated scores across completed tests in that pillar.
- **NeuroBench Index**: Weighted composite (`0–100`) across all completed pillars.
- **Temporal Windows**: Sessions are aggregated into **Daily** (`1d`), **Weekly** (`7d`), **Monthly** (`30d`), and **Annual** (`365d`) buckets, computing trend deltas, consistency streaks, and time-series points for `EvolutionChart`.

---

## 4. Hybrid Cookie + `localStorage` Vault

`src/core/storage.ts` implements a resilient client-side vault designed to survive static hosting, subpaths, and sandboxed HTTPS iframes:

1. **Compact Account Cookie (`nb_account_v1`)**: Stores the active account profile (`id`, `name`, `locale`, `theme`, `fontMode`, `audioEnabled`) and compact summary snapshot. Automatically appends `; SameSite=None; Secure; Partitioned` (CHIPS) when running over HTTPS and falls back to `; SameSite=Lax` on local HTTP.
2. **Full History Vault (`nb_vault_v1`)**: Persists complete individual session logs and completed circuit runs in `localStorage` (with a compact cookie fallback mirror if `localStorage` is restricted).
3. **Concurrency Safety**: `useBenchmarkStore.tsx` maintains a synchronous `vaultRef` alongside React state so rapid back-to-back circuit completions never overwrite earlier test results in the same tick.
4. **Data Portability**: Full JSON export/import with schema validation lets users move history across browsers or clear local data cleanly.

---

## 5. Responsive Device Architecture

Rather than scaling a single desktop layout down, `useDeviceProfile.ts` classifies the viewport and input capabilities into three distinct ergonomic tiers:

- **Mobile (`< 768px`)**: Bottom dock navigation bar, compact top header, full-width touch-friendly arenas, thumb-zone controls, and vertical stat stacks.
- **Tablet / Laptop (`768px–1279px`)**: Compact top navigation bar, 2-column hybrid cards, and balanced chart/table proportions.
- **Desktop PC (`>= 1280px`)**: Precision laboratory top bar with persistent Telemetry + Brand + Controls contract, 3-column benchmark catalog, and side-by-side Radar + Evolution panels.

---

## 6. Performance & Asset Strategy

- **Zero Runtime Image Bloat**: The NeuroBench emblem (`NeuroBenchLogo.tsx` / `public/favicon.svg`), Hexagonal Radar, and Evolution Chart are crisp inline/static SVGs weighing only a few kilobytes.
- **Per-Game Code Splitting**: Only the active game's JS chunk is fetched when launching or hovering a benchmark card.
- **Procedural Audio (`src/core/audio.ts`)**: Generates envelopes, harmonic confirmations, and auditory reaction bursts via `AudioContext` oscillators (`0 KB` of MP3/WAV assets).
- **Automated Verification**: Vitest validates psychometric formulas (`psychometrics.ts`), scoring monotonicity across all 30 tests, mathematical generator proofs (polyomino chirality + Tower of London exact BFS shortest paths), analytics window calculations, storage serialization, registry balance (`6 × 5 = 30`), and 100% bidirectional i18n key + placeholder parity across all locales.
