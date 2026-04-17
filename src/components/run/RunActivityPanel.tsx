import { useEffect, useRef } from 'react';
import { CheckCircle2, AlertCircle, Circle, Loader2 } from 'lucide-react';
import { ActivityIcon } from '@/components/builder/ActivityIcon';
import type { RunQueueItem, RunStatusMap } from '@/types/run';

// ─── Status icon ──────────────────────────────────────────────────────────────

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'running':
      return (
        <span className="run-panel-spin" aria-label="Running">
          <Loader2 size={14} strokeWidth={2} />
        </span>
      );
    case 'completed':
      return <CheckCircle2 size={14} strokeWidth={2} className="run-panel-icon--ok" aria-label="Completed" />;
    case 'error':
      return <AlertCircle size={14} strokeWidth={2} className="run-panel-icon--error" aria-label="Error" />;
    default:
      return <Circle size={14} strokeWidth={1.5} className="run-panel-icon--pending" aria-label="Pending" />;
  }
}

// ─── Single panel row ─────────────────────────────────────────────────────────

interface PanelRowProps {
  item: RunQueueItem;
  status: string;
  errorMessage?: string;
  isActive: boolean;
}

function PanelRow({ item, status, errorMessage, isActive }: PanelRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  // Scroll into view when this row first becomes active
  useEffect(() => {
    if (isActive && rowRef.current) {
      rowRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isActive]);

  const rowClass = [
    'run-panel-row',
    isActive ? 'run-item--active' : '',
    status === 'completed' ? 'run-item--completed' : '',
    status === 'error' ? 'run-item--error' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={rowRef} className={rowClass} role="listitem">
      {/* Left accent bar + icon chip */}
      <span
        className="run-panel-chip"
        style={{ background: item.iconColor }}
        aria-hidden="true"
      >
        <ActivityIcon kind={item.kind} size={12} color="#fff" />
      </span>

      {/* Text block */}
      <div className="run-panel-text">
        <div className="run-panel-name">
          <span className="run-panel-label-badge">{item.displayLabel}</span>
          {item.label}
        </div>
        <div className="run-panel-sub">{item.columnTitle}</div>
        {status === 'error' && errorMessage && (
          <div className="run-panel-error-msg" title={errorMessage}>
            {errorMessage}
          </div>
        )}
      </div>

      {/* Status icon */}
      <div className="run-panel-status-icon" aria-hidden="true">
        <StatusIcon status={status} />
      </div>
    </div>
  );
}

// ─── Panel ────────────────────────────────────────────────────────────────────

interface RunActivityPanelProps {
  queue: RunQueueItem[];
  statusMap: RunStatusMap;
  runningActivityIds: string[];
}

export function RunActivityPanel({
  queue,
  statusMap,
  runningActivityIds,
}: RunActivityPanelProps) {
  const runningSet = new Set(runningActivityIds);

  return (
    <aside className="run-activity-panel" aria-label="Run activity">
      <div className="run-panel-header">
        <span className="run-panel-title">Run Activity</span>
        <span className="run-panel-count">{queue.length}</span>
      </div>

      <div
        className="run-panel-list"
        role="list"
        aria-live="polite"
        aria-label="Execution progress"
      >
        {queue.length === 0 ? (
          <div className="run-panel-empty">No activities configured</div>
        ) : (
          queue.map((item) => {
            const itemState = statusMap[item.activityId];
            return (
              <PanelRow
                key={item.id}
                item={item}
                status={itemState?.status ?? 'pending'}
                errorMessage={itemState?.errorMessage}
                isActive={runningSet.has(item.activityId)}
              />
            );
          })
        )}
      </div>
    </aside>
  );
}
