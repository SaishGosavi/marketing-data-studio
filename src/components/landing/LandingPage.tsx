/**
 * LandingPage
 *
 * Two-column layout matching Figma "1 MC Automation Home":
 *   Left  (flex:1, ~1098px) → AutomationSnapshot + AllAutomationsTable
 *   Right (366px fixed)     → RecentActivityPanel
 *
 * Background: #f3f2f2 (Figma body colour)
 * Padding:    16px all sides
 * Gap:        16px between columns
 */
import { AutomationSnapshot }  from './AutomationSnapshot';
import { AllAutomationsTable } from './AllAutomationsTable';
import { RecentActivityPanel } from './RecentActivityPanel';
import { useNavigationStore }  from '@/state/navigationStore';
import { useBuilderStore }     from '@/state/builderStore';

export function LandingPage() {
  const navigate            = useNavigationStore(s => s.navigate);
  const setAutomationName   = useBuilderStore(s => s.setAutomationName);

  function handleNew() {
    setAutomationName('Untitled Automation');
    navigate('builder');
  }

  return (
    <div className="landing-page">
      {/* ── two-column grid ─────────────────────────────────────────── */}
      <div className="landing-body">

        {/* ── LEFT column ─────────────────────────────────────────── */}
        <div className="landing-main">
          <AutomationSnapshot />
          <AllAutomationsTable onNew={handleNew} />
        </div>

        {/* ── RIGHT column ────────────────────────────────────────── */}
        <div className="landing-sidebar">
          <RecentActivityPanel />
        </div>
      </div>
    </div>
  );
}
