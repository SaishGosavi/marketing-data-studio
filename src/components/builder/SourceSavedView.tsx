import { useBuilderStore } from '@/state/builderStore';
import { ACTIVITY_META, ACTIVITY_OPTIONS } from '@/constants/builder';
import type { Activity } from '@/types/builder';
import { ActivityIcon } from './ActivityIcon';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function labelForOptionId(kind: 'schedule' | 'trigger' | 'file_drop', id: string | null): string {
  if (!id) return '—';
  const opt = ACTIVITY_OPTIONS[kind].find((o) => o.id === id);
  return opt?.label ?? id;
}

function formatTime(time: string | null): string {
  if (!time) return '—';
  const [hStr, mStr] = time.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function formatDate(date: string | null): string {
  if (!date) return '—';
  const [y, m, d] = date.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parseInt(m, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
}

function formatTimezone(tzId: string | null): string {
  if (!tzId) return '—';
  return tzId.replace('_', ' ');
}

// ─── Summary row ─────────────────────────────────────────────────────────────

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="source-saved-row">
      <span className="source-saved-row-label">{label}</span>
      <span className="source-saved-row-value">{value}</span>
    </div>
  );
}

// ─── SourceSavedView ──────────────────────────────────────────────────────────

interface SourceSavedViewProps {
  activity: Activity;
  columnId: string;
}

export function SourceSavedView({ activity, columnId }: SourceSavedViewProps) {
  const saveSourceConfig = useBuilderStore((s) => s.saveSourceConfig);
  const removeActivity   = useBuilderStore((s) => s.removeActivity);
  const meta = ACTIVITY_META[activity.kind];

  const handleEdit   = () => saveSourceConfig(activity.id, columnId, { saved: false });
  const handleRemove = () => removeActivity(activity.id, columnId);

  return (
    <div className="source-saved-view">
      {/* Header */}
      <div className="source-saved-header">
        <span
          className="source-saved-chip"
          style={{ background: meta.iconColor }}
          aria-hidden="true"
        >
          <ActivityIcon kind={activity.kind} size={14} color="#fff" />
        </span>
        <span className="source-saved-title">{meta.label}</span>
        <span className="source-saved-badge">Configured</span>
      </div>

      {/* Summary rows — conditional per kind */}
      <div className="source-saved-rows">
        {activity.kind === 'schedule' && (() => {
          const cfg = activity.config.scheduleConfig;
          return (
            <>
              <SummaryRow label="Start Date" value={formatDate(cfg?.startDate ?? null)} />
              <SummaryRow label="Start Time" value={formatTime(cfg?.startTime ?? null)} />
              <SummaryRow label="Time Zone"  value={formatTimezone(cfg?.timezone ?? null)} />
              <SummaryRow
                label="Frequency"
                value={labelForOptionId('schedule', cfg?.frequency ?? null)}
              />
            </>
          );
        })()}

        {activity.kind === 'trigger' && (() => {
          const cfg = activity.config.triggerConfig;
          return (
            <>
              <SummaryRow
                label="Event Type"
                value={labelForOptionId('trigger', cfg?.eventType ?? null)}
              />
              <SummaryRow
                label="Keep Active"
                value={cfg?.keepActive ? 'Yes' : 'No'}
              />
            </>
          );
        })()}

        {activity.kind === 'file_drop' && (() => {
          const cfg = activity.config.fileDropConfig;
          return (
            <>
              <SummaryRow
                label="Storage Location"
                value={labelForOptionId('file_drop', cfg?.location ?? null)}
              />
              <SummaryRow
                label="Keep Active"
                value={cfg?.keepActive ? 'Yes' : 'No'}
              />
            </>
          );
        })()}
      </div>

      {/* Footer: Remove (tertiary) + Edit (outline), right-aligned */}
      <div className="source-saved-footer">
        <button
          type="button"
          className="source-remove-btn"
          onClick={handleRemove}
        >
          Remove
        </button>
        <button
          type="button"
          className="source-edit-btn"
          onClick={handleEdit}
        >
          Edit
        </button>
      </div>
    </div>
  );
}
