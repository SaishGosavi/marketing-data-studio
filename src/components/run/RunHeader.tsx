import type { ReactNode } from 'react';
import {
  ArrowLeft,
  HelpCircle,
  Settings,
  RotateCcw,
  Play,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useBuilderStore } from '@/state/builderStore';
import { useNavigationStore } from '@/state/navigationStore';
import type { RunPhase, RunStatusMap, RunQueueItem } from '@/types/run';

// ─── Reused header primitives (same pattern as BuilderHeader) ─────────────────

function NavItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`nav-item ${className}`}>{children}</div>;
}

// ─── Run status badge (summary when done/running) ─────────────────────────────

interface StatusSummaryProps {
  phase: RunPhase;
  total: number;
  completed: number;
  errors: number;
}

function StatusSummary({ phase, total, completed, errors }: StatusSummaryProps) {
  if (phase === 'idle') return null;

  if (phase === 'running') {
    return (
      <div className="run-header-summary run-header-summary--running">
        <Loader2 size={13} strokeWidth={2} className="run-spin-icon" />
        <span>Running…</span>
      </div>
    );
  }

  if (phase === 'done') {
    const allOk = errors === 0;
    return (
      <div
        className={`run-header-summary ${allOk ? 'run-header-summary--ok' : 'run-header-summary--warn'}`}
      >
        {allOk ? (
          <CheckCircle2 size={13} strokeWidth={2} />
        ) : (
          <AlertCircle size={13} strokeWidth={2} />
        )}
        <span>
          {completed} completed
          {errors > 0 ? ` · ${errors} failed` : ''}
          {` of ${total}`}
        </span>
      </div>
    );
  }

  return null;
}

// ─── RunHeader ────────────────────────────────────────────────────────────────

interface RunHeaderProps {
  phase: RunPhase;
  statusMap: RunStatusMap;
  queue: RunQueueItem[];
  completedCount: number;
  errorCount: number;
  onRunAgain: () => void;
}

export function RunHeader({
  phase,
  queue,
  completedCount,
  errorCount,
  onRunAgain,
}: RunHeaderProps) {
  const automationName = useBuilderStore((s) => s.automationName);
  const closeRun = useNavigationStore((s) => s.closeRun);

  const navIconStyle: React.CSSProperties = {
    width: 16,
    height: 16,
    color: 'var(--slds-g-color-on-surface-inverse-1)',
    flexShrink: 0,
  };

  const isRunning = phase === 'running';

  return (
    <header
      style={{ fontFamily: 'var(--slds-g-font-family-base)' }}
      className="builder-page__header"
    >
      {/* Row 1 — dark nav */}
      <div className="nav-bar" role="banner" aria-label="Run screen header">

        {/* Back to Builder */}
        <NavItem>
          <button
            type="button"
            className="run-nav-back-btn"
            onClick={() => {
              if (isRunning) {
                if (!window.confirm('A run is in progress. Leave and return to Builder?')) return;
              }
              closeRun();
            }}
            aria-label="Back to Builder"
            title="Back to Builder"
          >
            <ArrowLeft style={navIconStyle} strokeWidth={2} />
          </button>
        </NavItem>

        {/* Breadcrumb */}
        <NavItem className="nav-item--flex1">
          <span className="nav-breadcrumb" style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
            <span className="nav-breadcrumb-app">Marketing Data Studio</span>
            <span className="nav-breadcrumb-sep" style={{ margin: '0 6px' }}>/</span>
            <span
              className="nav-page-title"
              style={{ pointerEvents: 'none', cursor: 'default' }}
            >
              {automationName}
            </span>
            <span className="nav-breadcrumb-sep" style={{ margin: '0 6px' }}>/</span>
            <span
              style={{
                color: 'var(--slds-g-color-on-surface-inverse-1)',
                fontSize: 'var(--slds-g-font-size-base)',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              Run
            </span>
          </span>
        </NavItem>

        {/* Settings */}
        <NavItem>
          <Settings style={navIconStyle} strokeWidth={1.8} />
        </NavItem>

        {/* Help */}
        <NavItem className="nav-item--gap2">
          <HelpCircle style={navIconStyle} strokeWidth={1.8} />
          <span
            style={{
              color: 'var(--slds-g-color-on-surface-inverse-1)',
              fontSize: 'var(--slds-g-font-size-base)',
              lineHeight: '18px',
              whiteSpace: 'nowrap',
            }}
          >
            Help
          </span>
        </NavItem>
      </div>

      {/* Row 2 — toolbar */}
      <div className="toolbar-bar" role="toolbar" aria-label="Run toolbar">

        {/* Left — context label + live summary */}
        <div className="toolbar-left">
          <div className="run-toolbar-context">
            <Play size={13} strokeWidth={2} style={{ color: '#0176d3', flexShrink: 0 }} />
            <span className="run-toolbar-label">
              {queue.length} {queue.length === 1 ? 'activity' : 'activities'}
            </span>
          </div>

          <div className="toolbar-sep" aria-hidden="true" />

          <StatusSummary
            phase={phase}
            total={queue.length}
            completed={completedCount}
            errors={errorCount}
          />
        </div>

        {/* Right — Run Again */}
        <div className="toolbar-right">
          <button
            type="button"
            className={`run-again-btn${isRunning ? ' is-disabled' : ''}`}
            onClick={isRunning ? undefined : onRunAgain}
            disabled={isRunning}
            aria-label={isRunning ? 'Run in progress' : 'Run Again'}
            title={isRunning ? 'Run in progress…' : 'Run Again'}
          >
            <RotateCcw size={13} strokeWidth={2} style={{ marginRight: 6 }} />
            {isRunning ? 'Running…' : 'Run Again'}
          </button>
        </div>
      </div>
    </header>
  );
}
