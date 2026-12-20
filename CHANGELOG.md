# Changelog

All notable changes to **NeuroBench** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.1.0] — Cognitive Expansion, Multi-Theme System & WCAG 2.2 Accessibility

### Added
- **6 Peer-Reviewed Cognitive Benchmarks** (expanding the suite from 18 to **24 balanced tests**, 4 per pillar):
  - **Eriksen Flanker** (*Eriksen & Eriksen, 1974*) — selective attention & interference control (`reflex`).
  - **Fitts's Law Shuttle** (*Fitts, 1954*) — motor throughput measured in `bits/s` (`motor`).
  - **Trail Making B** (*Reitan, 1958*) — visual-conceptual set-shifting (`perception`).
  - **Wisconsin Card Sort** (*Berg, 1948*) — adaptive rule discovery & cognitive flexibility (`logic`).
  - **Digit-Symbol Coding** (*Wechsler WAIS DSST*) — sustained processing speed (`processing`).
  - **Tower of London** (*Shallice, 1982*) — executive look-ahead planning (`processing`).
- **4 Calibrated Semantic Themes** persisted in the account cookie:
  - `Obsidian Lab` (ISO 9241-300 anti-halation dark), `Daylight Clinical` (Swiss light), `Amber Telemetry` (low-blue night), and `High Contrast AAA` (`7:1+` WCAG 2.2 AAA).
- **Accessible Typography Toggle**: Switch between `Plus Jakarta Sans` + `JetBrains Mono` and **Atkinson Hyperlegible** (Braille Institute).
- **NeuroBench Geometric Emblem & Favicon**: Added `/public/favicon.svg`, reusable `<NeuroBenchLogo />` in the header, and vector emblem rendering on the 1200×630 exported PNG Share Card.
- **WCAG 2.2 Accessibility Suite**: Skip-to-main-content link (`#main-content`), `role="radiogroup"` / `aria-pressed` / `aria-current` / `aria-live` semantics, `<th scope="col">` tables, and keyboard-focusable SVG points on `EvolutionChart`.
- **GitHub Documentation Suite**: Added `README.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `CONTRIBUTING.md`, `SECURITY.md`, and `CHANGELOG.md`.

### Changed
- Upgraded UI surfaces across `AppShell`, `ArenaShell`, `RadarChart`, `EvolutionChart`, and all 4 views to consume semantic CSS custom properties with zero `!important` overrides.
- Added scientific paradigm citations across all 24 test cards in `HubView`.

---

## [1.0.0] — Initial Static Release

### Added
- **18 Modular Cognitive Benchmarks** across 6 pillars (`Reflex`, `Motor`, `Memory`, `Perception`, `Logic`, `Processing`) with lazy code-splitting.
- **Central Analytics Hub** with 6-axis Hexagonal Cognitive Radar, Evolution Curve, and Daily / Weekly / Monthly / Annual aggregations.
- **Circuit Modes**: 6-Pillar Standard Circuit and Full Battery Mode with continuous run persistence.
- **Hybrid Cookie + `localStorage` Vault** with CHIPS iframe support and JSON export/import.
- **Adaptive Device Profiles**: Dedicated layouts for Mobile (`<768px`), Tablet/Laptop (`768–1279px`), and Desktop PC (`>=1280px`).
- **1200×630 Shareable PNG Result Card** rendered client-side via HTML5 Canvas.
- **Procedural Web Audio API Soundscapes** with zero external audio assets.
- **Bilingual i18n (`pt-BR` & `en-US`)** with Vitest parity tests and GitHub Actions CI/CD workflow for GitHub Pages.
