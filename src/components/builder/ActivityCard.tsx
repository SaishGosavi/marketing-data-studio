import { useEffect, useRef, useState, useCallback } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronRight, ChevronDown, MoreVertical, Copy, Trash2, Pencil } from 'lucide-react';
import { useBuilderStore } from '@/state/builderStore';
import { ACTIVITY_META, ACTIVITY_OPTIONS } from '@/constants/builder';
import type { Activity, ActivityDragData } from '@/types/builder';
import { ActivityIcon } from './ActivityIcon';

interface ActivityCardProps {
  activity: Activity;
  columnId: string;
}

// ─── Three-dot context menu — SLDS dropdown pattern ──────────────────────────

interface KebabMenuProps {
  onDuplicate: () => void;
  onDelete: () => void;
}

function KebabMenu({ onDuplicate, onDelete }: KebabMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div
      ref={menuRef}
      className="card-kebab-wrap"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* SLDS button_icon-x-small */}
      <button
        className={`card-kebab${open ? ' is-active' : ''}`}
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        aria-label="Activity options"
        aria-haspopup="true"
        aria-expanded={open}
        title="Options"
      >
        <MoreVertical size={14} strokeWidth={2} />
      </button>

      {/* SLDS dropdown */}
      {open && (
        <div
          className="kebab-dropdown"
          role="menu"
          aria-label="Activity options"
        >
          {/* SLDS dropdown__item */}
          <button
            className="kebab-option"
            role="menuitem"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
              onDuplicate();
            }}
          >
            <Copy size={13} strokeWidth={1.8} aria-hidden="true" />
            Duplicate
          </button>
          <div className="kebab-divider" aria-hidden="true" />
          {/* SLDS dropdown__item destructive */}
          <button
            className="kebab-option danger"
            role="menuitem"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
              onDelete();
            }}
          >
            <Trash2 size={13} strokeWidth={1.8} aria-hidden="true" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Activity Card — SLDS media_center + tile pattern ────────────────────────

export function ActivityCard({ activity, columnId }: ActivityCardProps) {
  const removeActivity       = useBuilderStore((s) => s.removeActivity);
  const duplicateActivity    = useBuilderStore((s) => s.duplicateActivity);
  const updateActivityConfig = useBuilderStore((s) => s.updateActivityConfig);
  const updateActivityName   = useBuilderStore((s) => s.updateActivityName);
  const toggleCollapse       = useBuilderStore((s) => s.toggleCollapse);
  const clearJustAdded       = useBuilderStore((s) => s.clearJustAdded);
  const label = useBuilderStore((s) => s.getActivityLabel(activity.id, columnId));

  const meta    = ACTIVITY_META[activity.kind];
  const options = ACTIVITY_OPTIONS[activity.kind];
  const isConfigured   = !!activity.config.selectedOptionId;
  const selectedOption = options.find((o) => o.id === activity.config.selectedOptionId);

  // ── Inline name editing ──────────────────────────────────────────────────
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');

  const startEditing = useCallback(() => {
    setDraftName(activity.customName ?? meta.label);
    setIsEditingName(true);
  }, [activity.customName, meta.label]);

  const commitName = useCallback(() => {
    updateActivityName(activity.id, columnId, draftName);
    setIsEditingName(false);
  }, [activity.id, columnId, draftName, updateActivityName]);

  const cancelEdit = useCallback(() => {
    setIsEditingName(false);
  }, []);

  const handleNameKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') { e.preventDefault(); commitName(); }
      if (e.key === 'Escape') { e.preventDefault(); cancelEdit(); }
    },
    [commitName, cancelEdit]
  );

  // When card collapses while editing, save immediately
  useEffect(() => {
    if (activity.collapsed && isEditingName) commitName();
  }, [activity.collapsed, isEditingName, commitName]);

  // Clear just-added flag after pop-in animation completes
  const clearedRef = useRef(false);
  useEffect(() => {
    if (activity.justAdded && !clearedRef.current) {
      clearedRef.current = true;
      const t = setTimeout(() => clearJustAdded(activity.id, columnId), 350);
      return () => clearTimeout(t);
    }
  }, [activity.justAdded, activity.id, columnId, clearJustAdded]);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: activity.id,
    data: {
      type: 'activity',
      activityId: activity.id,
      columnId,
      kind: activity.kind,
    } satisfies ActivityDragData,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    backgroundColor: meta.cardTint,
  };

  const cardClass = [
    'activity-card',
    isDragging         ? 'is-dragging' : '',
    activity.justAdded ? 'just-added'  : '',
    !activity.collapsed ? 'is-expanded' : '',
  ].filter(Boolean).join(' ');

  // Auto-collapse after user selects a value
  const handleSelect = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      if (!val) return;
      updateActivityConfig(activity.id, columnId, val);
      if (!activity.collapsed) {
        toggleCollapse(activity.id, columnId);
      }
    },
    [activity.id, activity.collapsed, columnId, updateActivityConfig, toggleCollapse]
  );

  return (
    <div ref={setNodeRef} style={style} className={cardClass} {...attributes}>

      {/* Card header row — SLDS media_center (figure + body + actions) */}
      <div className="card-row" {...listeners}>

        {/* Expand/collapse chevron — SLDS button_icon */}
        <button
          className="card-chevron"
          onClick={(e) => { e.stopPropagation(); toggleCollapse(activity.id, columnId); }}
          onPointerDown={(e) => e.stopPropagation()}
          aria-expanded={!activity.collapsed}
          aria-label={activity.collapsed ? 'Expand activity' : 'Collapse activity'}
        >
          {activity.collapsed
            ? <ChevronRight size={13} strokeWidth={2.5} aria-hidden="true" />
            : <ChevronDown  size={13} strokeWidth={2.5} aria-hidden="true" />}
        </button>

        {/* SLDS icon_container — colored icon chip (media__figure) */}
        <div
          className="card-icon-chip"
          style={{ background: meta.iconColor }}
          aria-hidden="true"
        >
          <ActivityIcon kind={activity.kind} size={13} color="#fff" />
        </div>

        {/* SLDS media__body — name + subtitle */}
        <div className="card-text">
          {/* Name row: edit icon (expanded only) + label + name or input */}
          {isEditingName ? (
            <div className="card-name-row">
              <span className="card-name-prefix">{label}</span>
              <input
                className="card-name-input"
                value={draftName}
                autoFocus
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={handleNameKeyDown}
                onBlur={commitName}
                onPointerDown={(e) => e.stopPropagation()}
                maxLength={60}
                aria-label="Activity name"
              />
            </div>
          ) : (
            <div className="card-name-row">
              {!activity.collapsed && (
                <button
                  className="card-name-edit-btn"
                  onClick={(e) => { e.stopPropagation(); startEditing(); }}
                  onPointerDown={(e) => e.stopPropagation()}
                  aria-label="Edit activity name"
                  title="Edit name"
                >
                  <Pencil size={10} strokeWidth={2.2} aria-hidden="true" />
                </button>
              )}
              {/* SLDS text-body_regular bold */}
              <div className="card-name">{label} {activity.customName ?? meta.label}</div>
            </div>
          )}

          {isConfigured && selectedOption && (
            /* SLDS text-body_small color_weak */
            <div className="card-subtitle">{selectedOption.label}</div>
          )}
          {!isConfigured && activity.collapsed && (
            /* SLDS text-body_small color_warning */
            <div className="card-subtitle card-subtitle--warn">Needs configuration</div>
          )}
        </div>

        {/* SLDS dropdown trigger */}
        <KebabMenu
          onDuplicate={() => duplicateActivity(activity.id, columnId)}
          onDelete={() => removeActivity(activity.id, columnId)}
        />
      </div>

      {/* Expanded config body — SLDS form_element pattern */}
      {!activity.collapsed && (
        <div className="card-body-expand">
          {/* SLDS form-element */}
          <label className="cfg-field-label" htmlFor={`cfg-${activity.id}`}>
            Select Data stream / Object
          </label>

          {/* SLDS select_container */}
          <div className="cfg-select-container">
            <select
              id={`cfg-${activity.id}`}
              className={[
                'cfg-select',
                !isConfigured ? 'needs-config' : '',
                activity.justAdded && !isConfigured ? 'pulse' : '',
              ].filter(Boolean).join(' ')}
              value={activity.config.selectedOptionId ?? ''}
              onChange={handleSelect}
              onPointerDown={(e) => e.stopPropagation()}
              aria-required="true"
              aria-invalid={!isConfigured}
            >
              <option value="" disabled>Select…</option>
              {options.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
