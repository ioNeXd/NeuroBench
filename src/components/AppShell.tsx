import type { ReactNode } from 'react';
import { Activity, BookOpen, Compass, Flame, User } from 'lucide-react';
import { sensory } from '../core/audio';
import type { DeviceProfile } from '../core/types';
import { useBenchmarkStore } from '../hooks/useBenchmarkStore';
import { TEST_REGISTRY } from '../tests/registry';
import { NeuroBenchLogo } from './NeuroBenchLogo';

export type NavTab = 'hub' | 'circuit' | 'evolution' | 'methodology' | 'account';

interface AppShellProps {
  activeTab: NavTab;
  inArena: boolean;
  deviceProfile: DeviceProfile;
  onNavigate: (tab: NavTab) => void;
  onQuickStartCircuit: () => void;
  children: ReactNode;
}

export function AppShell({
  activeTab,
  inArena,
  deviceProfile,
  onNavigate,
  onQuickStartCircuit,
  children,
}: AppShellProps) {
  const { dict } = useBenchmarkStore();

  const navItems: Array<{ id: NavTab; label: string; Icon: typeof Compass }> = [
    { id: 'hub', label: dict.nav.hub, Icon: Compass },
    { id: 'circuit', label: dict.nav.circuit, Icon: Flame },
    { id: 'evolution', label: dict.nav.evolution, Icon: Activity },
    { id: 'methodology', label: dict.nav.methodology, Icon: BookOpen },
    { id: 'account', label: dict.nav.account, Icon: User },
  ];

  // Mobile (<768px): Compact top bar + thumb-zone bottom bar (combined sticky height <= 15% viewport)
  if (deviceProfile === 'mobile') {
    return (
      <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <a href="#main-content" className="nb-skip-link">
          {dict.nav.skipToMain}
        </a>

        <header className="sticky top-0 z-30 h-13 px-4 flex items-center justify-between gap-4 bg-[var(--bg-canvas)]/94 backdrop-blur-md border-b border-[var(--border-subtle)]">
          <button
            type="button"
            aria-label={dict.nav.homeAriaLabel}
            onClick={() => {
              sensory.click();
              onNavigate('hub');
            }}
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <NeuroBenchLogo size={22} />
            <span>NeuroBench</span>
          </button>

          <button
            type="button"
            aria-label={dict.nav.startCircuit}
            onClick={() => {
              sensory.click();
              onQuickStartCircuit();
            }}
            className="px-3.5 py-1.5 min-h-[36px] rounded-lg bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {dict.nav.startCircuit}
          </button>
        </header>

        <main id="main-content" tabIndex={-1} className={`flex-1 px-4 pt-4 outline-none ${inArena ? 'pb-6' : 'pb-22'}`}>
          {children}
        </main>

        {!inArena && (
          <nav
            aria-label="Mobile Navigation"
            className="fixed bottom-0 left-0 right-0 z-40 h-15 bg-[var(--bg-subtle)]/96 backdrop-blur-md border-t border-[var(--border-subtle)] grid grid-cols-5 items-center"
          >
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={label}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    sensory.click();
                    onNavigate(id);
                  }}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                    isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span className="text-[11px] font-medium whitespace-nowrap">{label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    );
  }

  // Tablet / Laptop (768-1279px) & PC Desktop (>=1280px): Strict 3-Zone Top Bar Contract
  const containerClass = deviceProfile === 'desktop' ? 'max-w-7xl' : 'max-w-5xl';
  const headerPy = deviceProfile === 'desktop' ? 'py-3.5' : 'py-3';

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="nb-skip-link">
        {dict.nav.skipToMain}
      </a>

      <header className="sticky top-0 z-30 bg-[var(--bg-canvas)]/94 backdrop-blur-md border-b border-[var(--border-subtle)]">
        <div
          className={`${containerClass} mx-auto px-6 ${headerPy} flex items-center justify-between gap-8`}
        >
          {/* Zone 1: Brand icon + single-line wordmark */}
          <button
            type="button"
            aria-label={dict.nav.homeAriaLabel}
            onClick={() => {
              sensory.click();
              onNavigate('hub');
            }}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <NeuroBenchLogo size={26} />
            <span>NeuroBench</span>
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav aria-label="Primary Navigation" className="flex items-center gap-7 text-sm font-medium">
            {navItems.map(({ id, label }) => {
              const isActive = activeTab === id && !inArena;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    sensory.click();
                    onNavigate(id);
                  }}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[var(--text-primary)] border-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            aria-label={dict.nav.startCircuit}
            onClick={() => {
              sensory.click();
              onQuickStartCircuit();
            }}
            className="px-4 py-2 min-h-[40px] rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.startCircuit}
          </button>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className={`flex-1 w-full ${containerClass} mx-auto px-6 py-6 sm:py-8 outline-none`}>
        {children}
      </main>

      <footer className="border-t border-[var(--border-subtle)] mt-auto">
        <div
          className={`${containerClass} mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]`}
        >
          <span>NeuroBench · {dict.inputProfiles[deviceProfile]}</span>
          <span>
            {TEST_REGISTRY.length} Benchmarks · Cookie Local Account · PT-BR / EN-US
          </span>
        </div>
      </footer>
    </div>
  );
}
