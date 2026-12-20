# NeuroBench Design System

NeuroBench's visual language is engineered as a **Precision Cognitive Instrument** — combining Swiss grid rigor, low-glare laboratory surfaces, and WCAG 2.2 AA/AAA accessibility.

---

## 1. Foundational HCI & Design Principles

| Principle / Reference | Application in NeuroBench |
| :--- | :--- |
| **Dieter Rams — *Ten Principles for Good Design*** | Zero decorative clutter or vanity chrome; every line, border, and badge communicates live telemetry or test affordance. |
| **Josef Müller-Brockmann — *Grid Systems*** | Strict 12-column / 8px spatial rhythm, hairline dividers, and consistent horizontal baselines across all 3 device profiles. |
| **Edward Tufte — *Data-Ink Ratio*** | Clean SVG radar and evolution plots without noisy 3D effects, heavy drop shadows, or redundant chrome. |
| **Fitts's Law (1954)** | Generous `>= 44×44px` interactive hit targets across mobile and desktop, thumb-zone actions on phones, and minimal travel distance in test arenas. |
| **Hick-Hyman Law (1952)** | Progressive disclosure: 6 clear cognitive pillars, focused pre-test briefings, and a strict 3-zone top bar without cognitive overload. |
| **ISO 9241-300 — Anti-Halation Ergonomics** | Dark themes avoid harsh `#FFFFFF` on `#000000` glare by default (`#E6EDF5` on `#080B12`), while offering a dedicated **High Contrast AAA** mode for users who need maximum contrast. |

---

## 2. Semantic Theme Architecture (4 Calibrated Palettes)

All surfaces, borders, text tiers, and interactive accents consume CSS custom properties defined in `src/index.css` via `data-theme="..."` on `<html>`. Zero `!important` overrides are used.

| Token | `obsidian` (Default) | `clinical` (Light) | `amber` (Night) | `high-contrast` (AAA) |
| :--- | :---: | :---: | :---: | :---: |
| `--bg-canvas` | `#080B12` | `#F4F7FA` | `#0C0A09` | `#000000` |
| `--bg-subtle` | `#0C101A` | `#EBF0F6` | `#120F0D` | `#05070B` |
| `--surface-1` | `#0F141F` | `#FFFFFF` | `#171412` | `#0A0D14` |
| `--surface-2` | `#161D2C` | `#EDF2F7` | `#221D19` | `#141A26` |
| `--border-subtle` | `#1D273B` | `#D5DFEB` | `#2E2620` | `#64748B` |
| `--border-strong` | `#2E3D59` | `#94A3B8` | `#4A3D33` | `#CBD5E1` |
| `--text-primary` | `#E6EDF5` | `#0F172A` | `#F5EFE6` | `#FFFFFF` |
| `--text-secondary` | `#94A3B8` | `#475569` | `#B5A798` | `#E2E8F0` |
| `--text-muted` | `#64748B` | `#64748B` | `#847566` | `#CBD5E1` |
| `--accent-primary` | `#06B6D4` | `#0284C7` | `#F59E0B` | `#38BDF8` |
| `--accent-hover` | `#22D3EE` | `#0369A1` | `#FBBF24` | `#7DD3FC` |
| `--accent-contrast` | `#080B12` | `#FFFFFF` | `#0C0A09` | `#000000` |
| `--state-success` | `#10B981` | `#059669` | `#22C55E` | `#4ADE80` |
| `--state-warning` | `#F59E0B` | `#D97706` | `#F59E0B` | `#FACC15` |
| `--state-error` | `#F43F5E` | `#E11D48` | `#FB7185` | `#FB7185` |

### Theme Selection Guidelines
- **Obsidian Lab**: Optimal for desktop focus, reaction stimuli, and reduced screen luminance.
- **Daylight Clinical**: Designed for bright environments, daylight mobile usage, and users who experience dark-mode astigmatism halation.
- **Amber Telemetry**: Minimizes short-wavelength blue emission during late-night training.
- **High Contrast AAA**: Exceeds WCAG 2.2 AAA (`>= 7:1` body text contrast) with high-visibility borders (`#64748B` / `#CBD5E1`).

---

## 3. Typography & Legibility System

Two selectable typography modes are controlled via `data-font="..."` on `<html>`:

1. **Lab Precision (`precision`)**:
   - **UI & Headings**: `Plus Jakarta Sans` — geometric clarity with open apertures and balanced x-height.
   - **Telemetry & Timers**: `JetBrains Mono` with `font-variant-numeric: tabular-nums` so live millisecond counters and WPM readouts never jitter horizontally.
2. **Hyperlegible (`hyperlegible`)**:
   - **UI & Headings**: `Atkinson Hyperlegible` (designed by the Braille Institute) — maximizes character distinction (`I / l / 1`, `O / 0`, `B / 8`) for low-vision readers and high-speed cognitive scanning.
   - **Telemetry & Timers**: `JetBrains Mono` (`tabular-nums`).

---

## 4. Brand Mark & Iconography

- **Emblem (`public/favicon.svg` & `src/components/NeuroBenchLogo.tsx`)**: A calibrated hexagonal neural-prism featuring a precision outer hexagon (echoing the 6 cognitive pillars), internal synaptic axes, and a central optical node.
- **Favicon & Share Card Parity**: The exact same geometric mark appears in the browser tab (`favicon.svg`), application header (`<NeuroBenchLogo />`), and the exported 1200×630 PNG result card (`src/core/cardGenerator.ts`).
- **UI Icons**: Consistent 1.75px-stroke `lucide-react` iconography with `aria-hidden="true"` when paired with visible labels.

---

## 5. WCAG 2.2 Accessibility Standards

Every view and new benchmark module must adhere to:

- **Landmarks & Bypass Blocks (2.4.1)**: Skip-to-main-content link (`.nb-skip-link`) targeting `#main-content`, semantic `<header>`, `<nav>`, `<main>`, and `<section>`.
- **Focus Appearance (2.4.11)**: Global `:focus-visible` outline (`2px solid var(--accent-primary)` with `2px` offset) across buttons, links, inputs, radio cards, and SVG data points.
- **ARIA Semantics**:
  - Navigation tabs use `aria-current="page"`.
  - Toggle buttons (audio, filters) use `aria-pressed`.
  - Theme and Font pickers use `role="radiogroup"` and `role="radio"` with `aria-checked`.
  - Live countdowns and test score announcements use `aria-live="polite"`.
  - Data tables declare `<th scope="col">`.
  - Interactive SVG points in `EvolutionChart` expose `tabIndex={0}` and descriptive `aria-label` values.
- **Motion Safety (2.3.3)**: `@media (prefers-reduced-motion: reduce)` disables non-essential animations and smooth scroll transitions.
