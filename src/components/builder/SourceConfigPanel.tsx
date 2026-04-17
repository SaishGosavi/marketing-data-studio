import { useState } from 'react';
import { useBuilderStore } from '@/state/builderStore';
import { ACTIVITY_META, ACTIVITY_OPTIONS } from '@/constants/builder';
import type {
  Activity,
  ScheduleSourceConfig,
  TriggerSourceConfig,
  FileDropSourceConfig,
} from '@/types/builder';
import { ActivityIcon } from './ActivityIcon';

// Common IANA timezone list for the Schedule form
const TIMEZONES = [
  { id: 'America/New_York',    label: 'Eastern Time (ET) — UTC−5/4' },
  { id: 'America/Chicago',     label: 'Central Time (CT) — UTC−6/5' },
  { id: 'America/Denver',      label: 'Mountain Time (MT) — UTC−7/6' },
  { id: 'America/Los_Angeles', label: 'Pacific Time (PT) — UTC−8/7' },
  { id: 'America/Anchorage',   label: 'Alaska Time (AKT) — UTC−9/8' },
  { id: 'Pacific/Honolulu',    label: 'Hawaii Time (HAT) — UTC−10' },
  { id: 'UTC',                 label: 'UTC — Coordinated Universal Time' },
  { id: 'Europe/London',       label: 'London (GMT/BST) — UTC+0/1' },
  { id: 'Europe/Paris',        label: 'Central European (CET) — UTC+1/2' },
  { id: 'Europe/Helsinki',     label: 'Eastern European (EET) — UTC+2/3' },
  { id: 'Asia/Dubai',          label: 'Gulf Standard Time — UTC+4' },
  { id: 'Asia/Kolkata',        label: 'India Standard Time — UTC+5:30' },
  { id: 'Asia/Bangkok',        label: 'Indochina Time — UTC+7' },
  { id: 'Asia/Shanghai',       label: 'China Standard Time — UTC+8' },
  { id: 'Asia/Tokyo',          label: 'Japan Standard Time — UTC+9' },
  { id: 'Australia/Sydney',    label: 'Australian Eastern Time — UTC+10/11' },
];

// ─── Schedule form ────────────────────────────────────────────────────────────

interface ScheduleFormProps {
  activityId: string;
  columnId: string;
  initial: ScheduleSourceConfig;
}

function ScheduleForm({ activityId, columnId, initial }: ScheduleFormProps) {
  const saveSourceConfig = useBuilderStore((s) => s.saveSourceConfig);
  const [draft, setDraft] = useState<ScheduleSourceConfig>(initial);

  const freqOptions = ACTIVITY_OPTIONS.schedule;

  const canSave = !!(draft.startDate && draft.startTime && draft.timezone && draft.frequency);

  const handleSave = () => {
    saveSourceConfig(activityId, columnId, {
      scheduleConfig: draft,
      selectedOptionId: draft.frequency,
      saved: true,
    });
  };

  return (
    <div className="source-config-form">
      {/* Start Date */}
      <div className="source-cfg-field">
        <label className="source-cfg-label" htmlFor={`${activityId}-start-date`}>
          Start Date
        </label>
        <input
          id={`${activityId}-start-date`}
          type="date"
          className="source-cfg-input"
          value={draft.startDate ?? ''}
          onChange={(e) => setDraft((d) => ({ ...d, startDate: e.target.value || null }))}
        />
      </div>

      {/* Start Time */}
      <div className="source-cfg-field">
        <label className="source-cfg-label" htmlFor={`${activityId}-start-time`}>
          Start Time
        </label>
        <input
          id={`${activityId}-start-time`}
          type="time"
          className="source-cfg-input"
          value={draft.startTime ?? ''}
          onChange={(e) => setDraft((d) => ({ ...d, startTime: e.target.value || null }))}
        />
      </div>

      {/* Time Zone */}
      <div className="source-cfg-field">
        <label className="source-cfg-label" htmlFor={`${activityId}-timezone`}>
          Time Zone
        </label>
        <div className="source-cfg-select-wrap">
          <select
            id={`${activityId}-timezone`}
            className="source-cfg-select"
            value={draft.timezone ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, timezone: e.target.value || null }))}
          >
            <option value="" disabled>Select time zone…</option>
            {TIMEZONES.map((tz) => (
              <option key={tz.id} value={tz.id}>{tz.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Frequency */}
      <div className="source-cfg-field">
        <label className="source-cfg-label" htmlFor={`${activityId}-frequency`}>
          Frequency
        </label>
        <div className="source-cfg-select-wrap">
          <select
            id={`${activityId}-frequency`}
            className="source-cfg-select"
            value={draft.frequency ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, frequency: e.target.value || null }))}
          >
            <option value="" disabled>Select frequency…</option>
            {freqOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        className="source-cfg-save-btn"
        disabled={!canSave}
        onClick={handleSave}
      >
        Save
      </button>
    </div>
  );
}

// ─── Trigger form ─────────────────────────────────────────────────────────────

interface TriggerFormProps {
  activityId: string;
  columnId: string;
  initial: TriggerSourceConfig;
}

function TriggerForm({ activityId, columnId, initial }: TriggerFormProps) {
  const saveSourceConfig = useBuilderStore((s) => s.saveSourceConfig);
  const [draft, setDraft] = useState<TriggerSourceConfig>(initial);

  const eventOptions = ACTIVITY_OPTIONS.trigger;
  const canSave = !!draft.eventType;

  const handleSave = () => {
    saveSourceConfig(activityId, columnId, {
      triggerConfig: draft,
      selectedOptionId: draft.eventType,
      saved: true,
    });
  };

  return (
    <div className="source-config-form">
      {/* Event Type */}
      <div className="source-cfg-field">
        <label className="source-cfg-label" htmlFor={`${activityId}-event-type`}>
          Event Type
        </label>
        <div className="source-cfg-select-wrap">
          <select
            id={`${activityId}-event-type`}
            className="source-cfg-select"
            value={draft.eventType ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, eventType: e.target.value || null }))}
          >
            <option value="" disabled>Select event type…</option>
            {eventOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Keep Active */}
      <div className="source-cfg-field source-cfg-field--toggle">
        <div className="source-cfg-toggle-info">
          <span className="source-cfg-label source-cfg-label--inline">Keep Active</span>
          <span className="source-cfg-hint">
            Re-trigger automatically when conditions are met
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={draft.keepActive}
          className={`source-cfg-toggle${draft.keepActive ? ' is-on' : ''}`}
          onClick={() => setDraft((d) => ({ ...d, keepActive: !d.keepActive }))}
          aria-label="Keep Active"
        >
          <span className="source-cfg-toggle-thumb" />
        </button>
      </div>

      <button
        type="button"
        className="source-cfg-save-btn"
        disabled={!canSave}
        onClick={handleSave}
      >
        Save
      </button>
    </div>
  );
}

// ─── File Drop form ───────────────────────────────────────────────────────────

interface FileDropFormProps {
  activityId: string;
  columnId: string;
  initial: FileDropSourceConfig;
}

function FileDropForm({ activityId, columnId, initial }: FileDropFormProps) {
  const saveSourceConfig = useBuilderStore((s) => s.saveSourceConfig);
  const [draft, setDraft] = useState<FileDropSourceConfig>(initial);

  const locationOptions = ACTIVITY_OPTIONS.file_drop;
  const canSave = !!draft.location;

  const handleSave = () => {
    saveSourceConfig(activityId, columnId, {
      fileDropConfig: draft,
      selectedOptionId: draft.location,
      saved: true,
    });
  };

  return (
    <div className="source-config-form">
      {/* Location */}
      <div className="source-cfg-field">
        <label className="source-cfg-label" htmlFor={`${activityId}-location`}>
          Storage Location
        </label>
        <div className="source-cfg-select-wrap">
          <select
            id={`${activityId}-location`}
            className="source-cfg-select"
            value={draft.location ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value || null }))}
          >
            <option value="" disabled>Select location…</option>
            {locationOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Keep Active */}
      <div className="source-cfg-field source-cfg-field--toggle">
        <div className="source-cfg-toggle-info">
          <span className="source-cfg-label source-cfg-label--inline">Keep Active</span>
          <span className="source-cfg-hint">
            Watch location continuously for new files
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={draft.keepActive}
          className={`source-cfg-toggle${draft.keepActive ? ' is-on' : ''}`}
          onClick={() => setDraft((d) => ({ ...d, keepActive: !d.keepActive }))}
          aria-label="Keep Active"
        >
          <span className="source-cfg-toggle-thumb" />
        </button>
      </div>

      <button
        type="button"
        className="source-cfg-save-btn"
        disabled={!canSave}
        onClick={handleSave}
      >
        Save
      </button>
    </div>
  );
}

// ─── SourceConfigPanel ────────────────────────────────────────────────────────

interface SourceConfigPanelProps {
  activity: Activity;
  columnId: string;
}

export function SourceConfigPanel({ activity, columnId }: SourceConfigPanelProps) {
  const meta = ACTIVITY_META[activity.kind];

  const scheduleInitial: ScheduleSourceConfig = {
    startDate: activity.config.scheduleConfig?.startDate ?? null,
    startTime: activity.config.scheduleConfig?.startTime ?? null,
    timezone: activity.config.scheduleConfig?.timezone ?? null,
    frequency: activity.config.scheduleConfig?.frequency ?? null,
  };

  const triggerInitial: TriggerSourceConfig = {
    eventType: activity.config.triggerConfig?.eventType ?? null,
    keepActive: activity.config.triggerConfig?.keepActive ?? false,
  };

  const fileDropInitial: FileDropSourceConfig = {
    location: activity.config.fileDropConfig?.location ?? null,
    keepActive: activity.config.fileDropConfig?.keepActive ?? false,
  };

  return (
    <div className="source-config-panel">
      {/* Panel header */}
      <div className="source-config-panel-header">
        <span
          className="source-config-panel-chip"
          style={{ background: meta.iconColor }}
          aria-hidden="true"
        >
          <ActivityIcon kind={activity.kind} size={14} color="#fff" />
        </span>
        <span className="source-config-panel-title">Configure {meta.label}</span>
      </div>

      {/* Kind-specific form */}
      {activity.kind === 'schedule' && (
        <ScheduleForm
          activityId={activity.id}
          columnId={columnId}
          initial={scheduleInitial}
        />
      )}
      {activity.kind === 'trigger' && (
        <TriggerForm
          activityId={activity.id}
          columnId={columnId}
          initial={triggerInitial}
        />
      )}
      {activity.kind === 'file_drop' && (
        <FileDropForm
          activityId={activity.id}
          columnId={columnId}
          initial={fileDropInitial}
        />
      )}
    </div>
  );
}
