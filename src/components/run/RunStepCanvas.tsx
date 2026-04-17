import { CheckCircle2, AlertCircle, Circle, Loader2 } from 'lucide-react';
import { ACTIVITY_META } from '@/constants/builder';
import { ActivityIcon } from '@/components/builder/ActivityIcon';
import type { Column, Activity } from '@/types/builder';
import type { RunStatusMap } from '@/types/run';

// ─── Status chip shown inside each run card ───────────────────────────────────

function StatusChip({ status }: { status: string }) {
  if (status === 'running') {
    return (
      <span className="run-card-status-chip run-card-status-chip--running">
        <Loader2 size={11} strokeWidth={2.5} className="run-spin-icon" />
        Running
      </span>
    );
  }
  if (status === 'completed') {
    return (
      <span className="run-card-status-chip run-card-status-chip--ok">
        <CheckCircle2 size={11} strokeWidth={2.5} />
        Done
      </span>
    );
  }
  if (status === 'error') {
    return (
      <span className="run-card-status-chip run-card-status-chip--error">
        <AlertCircle size={11} strokeWidth={2.5} />
        Failed
      </span>
    );
  }
  return (
    <span className="run-card-status-chip run-card-status-chip--pending">
      <Circle size={11} strokeWidth={2} />
      Pending
    </span>
  );
}

// ─── Single read-only activity card ──────────────────────────────────────────

interface RunCardProps {
  activity: Activity;
  displayLabel: string;
  status: string;
  errorMessage?: string;
  isActive: boolean;
}

function RunCard({ activity, displayLabel, status, errorMessage, isActive }: RunCardProps) {
  const meta = ACTIVITY_META[activity.kind];

  const cardClass = [
    'run-activity-card',
    isActive ? 'run-card--active' : '',
    status === 'completed' ? 'run-card--completed' : '',
    status === 'error' ? 'run-card--error' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={cardClass}
      style={{ backgroundColor: meta.cardTint }}
      aria-label={`${displayLabel} ${meta.label} — ${status}`}
    >
      <div className="run-card-row">
        {/* Icon chip */}
        <span
          className="run-card-icon-chip"
          style={{ background: meta.iconColor }}
          aria-hidden="true"
        >
          <ActivityIcon kind={activity.kind} size={12} color="#fff" />
        </span>

        {/* Label */}
        <div className="run-card-text">
          <div className="run-card-name">
            <span className="run-card-label-badge">{displayLabel}</span>
            {meta.label}
          </div>
          {errorMessage && (
            <div className="run-card-error-msg" title={errorMessage}>
              {errorMessage}
            </div>
          )}
        </div>

        {/* Status chip */}
        <StatusChip status={status} />
      </div>
    </div>
  );
}

// ─── Read-only column ─────────────────────────────────────────────────────────

interface RunColumnProps {
  column: Column;
  activities: Activity[];
  statusMap: RunStatusMap;
  runningSet: Set<string>;
}

function RunColumn({ column, activities, statusMap, runningSet }: RunColumnProps) {
  const columnLabel = `Step ${column.stepNumber}`;

  const hasActiveCard = activities.some((a) => runningSet.has(a.id));
  const hasError = activities.some((a) => statusMap[a.id]?.status === 'error');
  const allDone =
    activities.length > 0 &&
    activities.every(
      (a) => statusMap[a.id]?.status === 'completed' || statusMap[a.id]?.status === 'error'
    );

  const colClass = [
    'run-step-column',
    hasActiveCard ? 'run-col--active' : '',
    hasError && !hasActiveCard ? 'run-col--has-error' : '',
    allDone && !hasError ? 'run-col--done' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={colClass} role="region" aria-label={columnLabel}>
      {/* Column header */}
      <div className="run-col-header">
        <div className="run-col-header-left">
          <span className="column-title">{columnLabel}</span>
        </div>
        {allDone && !hasError && (
          <CheckCircle2
            size={13}
            strokeWidth={2}
            style={{ color: 'var(--slds-success)', flexShrink: 0 }}
            aria-label="Column complete"
          />
        )}
        {hasError && !hasActiveCard && (
          <AlertCircle
            size={13}
            strokeWidth={2}
            style={{ color: 'var(--slds-error)', flexShrink: 0 }}
            aria-label="Column has errors"
          />
        )}
      </div>

      {/* Cards */}
      <div className="run-col-body">
        {activities.length === 0 ? (
          <div className="run-col-empty">No activities</div>
        ) : (
          activities.map((activity, idx) => {
            const displayLabel = `${column.stepNumber}.${idx + 1}`;
            const itemState = statusMap[activity.id];
            return (
              <RunCard
                key={activity.id}
                activity={activity}
                displayLabel={displayLabel}
                status={itemState?.status ?? 'pending'}
                errorMessage={itemState?.errorMessage}
                isActive={runningSet.has(activity.id)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── Canvas ───────────────────────────────────────────────────────────────────

interface RunStepCanvasProps {
  columns: Column[];
  columnActivities: Record<string, Activity[]>;
  statusMap: RunStatusMap;
  runningActivityIds: string[];
}

export function RunStepCanvas({
  columns,
  columnActivities,
  statusMap,
  runningActivityIds,
}: RunStepCanvasProps) {
  const runningSet = new Set(runningActivityIds);

  return (
    <div className="canvas-scroll-area run-canvas" aria-label="Run canvas">
      <div className="canvas-columns-row">
        {columns.map((col) => (
          <RunColumn
            key={col.id}
            column={col}
            activities={columnActivities[col.id] ?? []}
            statusMap={statusMap}
            runningSet={runningSet}
          />
        ))}
      </div>
    </div>
  );
}
