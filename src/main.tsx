import '@salesforce-ux/design-system/assets/styles/salesforce-lightning-design-system.css';
import './index.css';
import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { useNavigationStore } from './state/navigationStore';
import { BuilderPage } from './components/builder/BuilderPage';
import { RunPage } from './components/run/RunPage';
import { LandingPage } from './components/landing/LandingPage';
import { DetailsPage } from './components/details/DetailsPage';
import { AppShell } from './components/shell/AppShell';

function App() {
  const screen = useNavigationStore((s) => s.screen);
  const goBack = useNavigationStore((s) => s.goBack);

  // Wire browser back button to our navigation stack
  useEffect(() => {
    function handlePopState() {
      goBack();
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [goBack]);

  // Builder and Run have their own full-screen headers — no AppShell wrapper
  if (screen === 'builder') return <BuilderPage />;
  if (screen === 'run')     return <RunPage />;

  return (
    <AppShell>
      {screen === 'landing' && <LandingPage />}
      {screen === 'details' && <DetailsPage />}
    </AppShell>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
