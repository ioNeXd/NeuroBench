import { useCallback, useEffect, useState } from 'react';
import { AppShell, type NavTab } from './components/AppShell';
import { ArenaShell } from './components/ArenaShell';
import type { TestId } from './core/types';
import { BenchmarkProvider } from './hooks/useBenchmarkStore';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import { TEST_BY_ID } from './tests/registry';
import { AccountView } from './views/AccountView';
import { CircuitView } from './views/CircuitView';
import { EvolutionView } from './views/EvolutionView';
import { HubView } from './views/HubView';
import { MethodologyView } from './views/MethodologyView';

interface RouteState {
  tab: NavTab;
  testId: TestId | null;
}

function parseHashRoute(): RouteState {
  if (typeof window === 'undefined') return { tab: 'hub', testId: null };
  const raw = window.location.hash.replace(/^#/, '');
  if (raw.startsWith('test/')) {
    const id = raw.slice(5) as TestId;
    if (TEST_BY_ID[id]) {
      return { tab: 'hub', testId: id };
    }
  }
  if (
    raw === 'circuit' ||
    raw === 'evolution' ||
    raw === 'methodology' ||
    raw === 'account' ||
    raw === 'hub'
  ) {
    return { tab: raw, testId: null };
  }
  return { tab: 'hub', testId: null };
}

function NeuroBenchApp() {
  const { deviceProfile, inputProfile } = useDeviceProfile();
  const [route, setRoute] = useState<RouteState>(parseHashRoute);
  const [circuitPlaying, setCircuitPlaying] = useState(false);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTab = useCallback((tab: NavTab) => {
    window.location.hash = tab;
    setRoute({ tab, testId: null });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const startTest = useCallback((testId: TestId) => {
    window.location.hash = `test/${testId}`;
    setRoute({ tab: 'hub', testId });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const activeModule = route.testId ? TEST_BY_ID[route.testId] : null;
  const inArena = Boolean(activeModule) || circuitPlaying;

  return (
    <AppShell
      activeTab={route.tab}
      inArena={inArena}
      deviceProfile={deviceProfile}
      onNavigate={navigateTab}
      onQuickStartCircuit={() => navigateTab('circuit')}
    >
      {activeModule ? (
        <ArenaShell
          key={activeModule.id}
          module={activeModule}
          deviceProfile={deviceProfile}
          inputProfile={inputProfile}
          onExit={() => navigateTab('hub')}
        />
      ) : route.tab === 'hub' ? (
        <HubView
          deviceProfile={deviceProfile}
          onStartTest={startTest}
          onOpenCircuit={() => navigateTab('circuit')}
        />
      ) : route.tab === 'circuit' ? (
        <CircuitView
          deviceProfile={deviceProfile}
          inputProfile={inputProfile}
          onActiveChange={setCircuitPlaying}
        />
      ) : route.tab === 'evolution' ? (
        <EvolutionView />
      ) : route.tab === 'methodology' ? (
        <MethodologyView />
      ) : (
        <AccountView />
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <BenchmarkProvider>
      <NeuroBenchApp />
    </BenchmarkProvider>
  );
}
