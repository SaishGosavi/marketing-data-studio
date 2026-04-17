import { useState, useCallback, useRef, useEffect } from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { X, Play, Plus, Sparkles } from 'lucide-react';
import { useBuilderStore } from '@/state/builderStore';
import {
  MAX_ACTIVITIES_PER_COLUMN,
  ACTIVITY_META,
  SOURCE_ACTIVITY_KINDS,
  STEP_ACTIVITY_KINDS,
} from '@/constants/builder';
import { STEP_ACTIVITY_CATALOG } from '@/data/activityCatalog';
import { parseActivityPrompt } from '@/lib/parseActivityPrompt';
import type { ActivityKind, Column } from '@/types/builder';
import { ActivityCard } from './ActivityCard';
import { ActivityIcon } from './ActivityIcon';
import { SourceConfigPanel } from './SourceConfigPanel';
import { SourceSavedView } from './SourceSavedView';

const EMPTY_ILLUSTRATION = '/images/empty/noresults-search.png';

// ─── Empty column state ────────────────────────────────────────────────────────

function EmptyColumnState({
  columnId,
  isOver,
  isSource,
}: {
  columnId: string;
  isOver: boolean;
  isSource: boolean;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const addActivity = useBuilderStore((s) => s.addActivity);
  const canAdd = useBuilderStore((s) => s.canAddToColumn(columnId));

  const kinds: ActivityKind[] = isSource ? SOURCE_ACTIVITY_KINDS : STEP_ACTIVITY_KINDS;

  const handlePick = useCallback(
    (kind: ActivityKind) => {
      const id = addActivity(columnId, kind);
      if (id) setPickerOpen(false);
    },
    [addActivity, columnId]
  );

  const bodyText = isOver
    ? 'Release to drop'
    : isSource
      ? 'Drag & drop or add Starting Source'
      : 'Drag & drop or add activity';

  const btnLabel = isSource ? '+ Add Starting Source' : '+ Add';

  return (
    <div
      className={`empty-column-state${isOver ? ' is-over' : ''}`}
      aria-live="polite"
    >
      <div className="empty-column-state-main">
        <img
          src={EMPTY_ILLUSTRATION}
          alt=""
          className="empty-column-illustration"
          width={120}
          height={120}
          decoding="async"
        />

        <p className="empty-zone-text">{bodyText}</p>

        <button
          type="button"
          className="empty-column-cta"
          onClick={() => setPickerOpen((o) => !o)}
          disabled={!canAdd}
          aria-expanded={pickerOpen}
          aria-haspopup="listbox"
          title={!canAdd ? 'This column is full' : undefined}
        >
          {pickerOpen ? 'Close' : btnLabel}
        </button>
      </div>

      {/* Quick-pick dropdown */}
      {pickerOpen && canAdd && (
        <div
          className="empty-quick-pick-card"
          role="listbox"
          aria-label={isSource ? 'Starting sources' : 'Activities'}
        >
          {kinds.map((kind) => {
            const meta = ACTIVITY_META[kind];
            return (
              <button
                key={kind}
                type="button"
                role="option"
                className="empty-quick-pick-row"
                onClick={() => handlePick(kind)}
              >
                <span
                  className="empty-quick-pick-chip"
                  style={{ background: meta.iconColor }}
                  aria-hidden="true"
                >
                  <ActivityIcon kind={kind} size={13} color="#ffffff" />
                </span>
                <span className="empty-quick-pick-label">{meta.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Step column footer — Add popover + Prompt bar ────────────────────────────

interface StepColumnFooterProps {
  columnId: string;
  /** Drives visibility: footer is only rendered when this is true */
  visible: boolean;
  /** Called when any popover inside opens/closes so the parent can pin visibility */
  onOpenChange: (open: boolean) => void;
}

function StepColumnFooter({ columnId, visible, onOpenChange }: StepColumnFooterProps) {
  const addActivity = useBuilderStore((s) => s.addActivity);
  const canAdd = useBuilderStore((s) => s.canAddToColumn(columnId));

  const [addOpen, setAddOpen] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptValue, setPromptValue] = useState('');
  const [promptFeedback, setPromptFeedback] = useState<string | null>(null);

  const promptRef = useRef<HTMLInputElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const promptBtnRef = useRef<HTMLButtonElement>(null);

  // Focus prompt input when bar opens
  useEffect(() => {
    if (promptOpen) {
      promptRef.current?.focus();
    }
  }, [promptOpen]);

  // Close add panel when footer becomes hidden (e.g. mouse left while closed)
  useEffect(() => {
    if (!visible) {
      setAddOpen(false);
      setPromptOpen(false);
    }
  }, [visible]);

  const handleAddToggle = useCallback(() => {
    setAddOpen((o) => {
      const next = !o;
      onOpenChange(next || promptOpen);
      return next;
    });
    setPromptOpen(false);
  }, [onOpenChange, promptOpen]);

  const handlePromptToggle = useCallback(() => {
    setPromptOpen((o) => {
      const next = !o;
      onOpenChange(next || addOpen);
      return next;
    });
    setAddOpen(false);
    setPromptFeedback(null);
  }, [onOpenChange, addOpen]);

    const handleAddPick = useCallback(
    (kind: ActivityKind) => {
      addActivity(columnId, kind);
      setAddOpen(false);
      onOpenChange(false);
    },
    [addActivity, columnId, onOpenChange]
  );

  const handlePromptSubmit = useCallback(() => {
    const { matches, noMatchReason } = parseActivityPrompt(promptValue);
    if (matches.length === 0) {
      setPromptFeedback(noMatchReason ?? 'No matches found.');
      return;
    }
    let added = 0;
    for (const kind of matches) {
      const id = addActivity(columnId, kind);
      if (id) added++;
    }
    setPromptValue('');
    setPromptFeedback(added > 0 ? `Added ${added} activit${added === 1 ? 'y' : 'ies'}.` : 'Column is full.');
  }, [addActivity, columnId, promptValue]);

  const handlePromptKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handlePromptSubmit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setPromptOpen(false);
        setPromptFeedback(null);
        setPromptValue('');
        onOpenChange(false);
        promptBtnRef.current?.focus();
      }
    },
    [handlePromptSubmit, onOpenChange]
  );

  const handleAddKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setAddOpen(false);
      onOpenChange(false);
      addBtnRef.current?.focus();
    }
  }, [onOpenChange]);

  return (
    <div
      className={`column-footer${visible ? ' column-footer--visible' : ''}`}
      onKeyDown={(e) => {
        // Escape falls through to individual handlers above; stop here
        if (e.key === 'Escape') e.stopPropagation();
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Prompt bar — floats above the footer row */}
      {promptOpen && (
        <div className="column-prompt-popover" role="search" aria-label="Add activities by description">
          <input
            ref={promptRef}
            className="column-prompt-input"
            type="text"
            placeholder="Describe activities to add…"
            aria-label="Describe activities to add"
            value={promptValue}
            onChange={(e) => {
              setPromptValue(e.target.value);
              setPromptFeedback(null);
            }}
            onKeyDown={handlePromptKeyDown}
          />
          {promptFeedback && (
            <p className="column-prompt-feedback" aria-live="polite">
              {promptFeedback}
            </p>
          )}
        </div>
      )}

      {/* Footer action row */}
      <div className="column-footer-actions">
        {/* Prompt button */}
        <button
          ref={promptBtnRef}
          type="button"
          className={`column-footer-btn${promptOpen ? ' is-active' : ''}`}
          onClick={handlePromptToggle}
          aria-expanded={promptOpen}
          aria-label="Open prompt bar"
        >
          <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
          Prompt
        </button>

        {/* Add button */}
        <button
          ref={addBtnRef}
          type="button"
          className={`column-footer-btn column-footer-btn--add${addOpen ? ' is-active' : ''}`}
          onClick={handleAddToggle}
          aria-expanded={addOpen}
          aria-haspopup="listbox"
          aria-label="Add activity"
        >
          Add
          <Plus size={13} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>

      {/* Add panel — scrollable list of catalog rows */}
      {addOpen && (
        <div
          className="column-add-panel"
          role="listbox"
          aria-label="Activities"
          onKeyDown={handleAddKeyDown}
        >
          {STEP_ACTIVITY_CATALOG.map(({ kind, label }) => {
            const meta = ACTIVITY_META[kind];
            const disabled = !canAdd;
            return (
              <button
                key={kind}
                type="button"
                role="option"
                className={`column-add-row${disabled ? ' is-disabled' : ''}`}
                onClick={() => !disabled && handleAddPick(kind)}
                disabled={disabled}
                title={disabled ? 'This column is full' : undefined}
              >
                <span
                  className="column-add-chip"
                  style={{ background: meta.iconColor }}
                  aria-hidden="true"
                >
                  <ActivityIcon kind={kind} size={13} color="#ffffff" />
                </span>
                <span className="column-add-label">{label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Step column — SLDS card pattern ─────────────────────────────────────────

interface StepColumnProps {
  column: Column;
  isDragActive: boolean;
  dragKind?: string;
}

export function StepColumn({ column, isDragActive, dragKind }: StepColumnProps) {
  const activities = useBuilderStore((s) => s.getColumnActivities(column.id));
  const removeColumn = useBuilderStore((s) => s.removeColumn);

  const isSource = column.type === 'source';
  const activityIds = activities.map((a) => a.id);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', columnId: column.id },
  });

  // Hover/focus visibility state for the footer
  const [footerVisible, setFooterVisible] = useState(false);
  // pinned: true while Add panel or Prompt bar is open — keeps footer visible even when pointer leaves
  const [footerPinned, setFooterPinned] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);

  // Show footer when hovered or focused inside, but only on non-empty step columns
  const showFooter = !isSource && activities.length > 0 && (footerVisible || footerPinned);

  // Mouse enter/leave on the entire column shell
  const handleMouseEnter = useCallback(() => setFooterVisible(true), []);
  const handleMouseLeave = useCallback(() => setFooterVisible(false), []);

  // Focus-within: keep visible when any child inside has focus
  const handleFocusIn = useCallback(() => setFooterVisible(true), []);
  const handleFocusOut = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    // Only hide when focus truly leaves the column (not just moving between children)
    if (!columnRef.current?.contains(e.relatedTarget as Node)) {
      setFooterVisible(false);
    }
  }, []);

  // Determine valid/invalid hover highlight during drag
  let overClass = '';
  if (isOver && isDragActive) {
    const isSourceKind =
      dragKind === 'trigger' || dragKind === 'schedule' || dragKind === 'file_drop';
    overClass = isSource === isSourceKind ? ' drag-over-valid' : ' drag-over-invalid';
  }

  const columnLabel = isSource ? 'Starting Source' : `Step ${column.stepNumber}`;

  return (
    <div
      ref={columnRef}
      className={`step-column${overClass}`}
      role="region"
      aria-label={columnLabel}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocusIn}
      onBlur={handleFocusOut}
    >
      {/* Column header — SLDS card__header */}
      <div className="column-header">
        <div className="column-header-left">
          {isSource && (
            <span className="source-play-icon" aria-hidden="true">
              <Play size={10} fill="currentColor" strokeWidth={0} />
            </span>
          )}
          <span className="column-title">{columnLabel}</span>
        </div>

        {!isSource && (
          <button
            className="column-close-btn"
            onClick={() => removeColumn(column.id)}
            title={`Remove ${columnLabel}`}
            aria-label={`Remove ${columnLabel}`}
          >
            <X size={12} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Droppable shell — contains both sortable list and footer */}
      <div
        ref={setNodeRef}
        className={`column-droppable-shell${isOver ? ' is-over' : ''}`}
      >
        {/* Column body — SLDS card__body */}
        <SortableContext items={activityIds} strategy={verticalListSortingStrategy}>
          <div
            className={`column-body${isSource && activities.length > 0 ? ' column-body--source-filled' : ''}`}
          >
            {activities.length === 0 ? (
              <EmptyColumnState
                columnId={column.id}
                isOver={isOver}
                isSource={isSource}
              />
            ) : isSource ? (
              activities.map((activity) =>
                activity.config.saved ? (
                  <SourceSavedView
                    key={activity.id}
                    activity={activity}
                    columnId={column.id}
                  />
                ) : (
                  <SourceConfigPanel
                    key={activity.id}
                    activity={activity}
                    columnId={column.id}
                  />
                )
              )
            ) : (
              activities.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  columnId={column.id}
                />
              ))
            )}
          </div>
        </SortableContext>

        {/* Footer — outside SortableContext so it is never a sortable item */}
        {!isSource && activities.length > 0 && (
          <StepColumnFooter
            columnId={column.id}
            visible={showFooter}
            onOpenChange={setFooterPinned}
          />
        )}
      </div>

      {/* Capacity indicator */}
      {activities.length >= MAX_ACTIVITIES_PER_COLUMN * 0.7 && (
        <div
          style={{
            height: 2,
            background:
              activities.length >= MAX_ACTIVITIES_PER_COLUMN
                ? '#ba0517'
                : activities.length >= MAX_ACTIVITIES_PER_COLUMN * 0.9
                ? '#dd7a01'
                : '#0176d3',
            width: `${(activities.length / MAX_ACTIVITIES_PER_COLUMN) * 100}%`,
            transition: 'width 0.3s ease, background 0.3s ease',
            alignSelf: 'flex-start',
            borderRadius: '0 0 0 0',
          }}
          title={`${activities.length}/${MAX_ACTIVITIES_PER_COLUMN} activities`}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
