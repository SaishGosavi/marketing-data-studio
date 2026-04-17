import { create } from 'zustand';
import { arrayMove } from '@dnd-kit/sortable';
import type { Activity, ActivityConfig, ActivityKind, Column } from '@/types/builder';
import {
  MAX_ACTIVITIES_PER_COLUMN,
  MAX_STEP_COLUMNS,
  SOURCE_COLUMN_ID,
  isSourceKind,
} from '@/constants/builder';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

type ColumnActivities = Record<string, Activity[]>;

// ─── Store shape ──────────────────────────────────────────────────────────────

interface BuilderStore {
  // ── Persistent data ──────────────────────────────────────────────────────
  columns: Column[];
  columnActivities: ColumnActivities;
  automationName: string;

  // ── Drag snapshot (for revert on cancel) ─────────────────────────────────
  dragSnapshot: { columns: Column[]; columnActivities: ColumnActivities } | null;

  // ── Computed helpers ──────────────────────────────────────────────────────
  getColumnActivities: (columnId: string) => Activity[];
  getStepColumns: () => Column[];
  canAddColumn: () => boolean;
  canAddToColumn: (columnId: string) => boolean;
  isSourceCol: (columnId: string) => boolean;

  /** Derives "S.1" or "1.2" label based on column type + position. */
  getActivityLabel: (activityId: string, columnId: string) => string;

  /** Searches all columns for an activity. */
  findActivity: (activityId: string) => { activity: Activity; columnId: string } | null;

  // ── Automation-level actions ──────────────────────────────────────────────
  setAutomationName: (name: string) => void;

  // ── Column actions ────────────────────────────────────────────────────────
  addColumn: () => void;
  removeColumn: (columnId: string) => void;
  /** Inserts a new blank step column immediately after `afterColumnId` and re-numbers all steps. */
  insertColumnAfter: (afterColumnId: string) => void;

  // ── Activity actions ──────────────────────────────────────────────────────
  /**
   * Creates a new activity in `columnId`.
   * Optionally inserts before the `overActivityId` when provided.
   * Returns the new activity's id on success, or null on validation failure.
   */
  addActivity: (
    columnId: string,
    kind: ActivityKind,
    overActivityId?: string
  ) => string | null;

  removeActivity: (activityId: string, columnId: string) => void;
  duplicateActivity: (activityId: string, columnId: string) => void;
  updateActivityConfig: (activityId: string, columnId: string, optionId: string) => void;
  updateActivityName: (activityId: string, columnId: string, name: string) => void;
  saveSourceConfig: (activityId: string, columnId: string, patch: Partial<ActivityConfig>) => void;
  toggleCollapse: (activityId: string, columnId: string) => void;

  /** Clears the justAdded flag after the pop-in animation finishes. */
  clearJustAdded: (activityId: string, columnId: string) => void;

  // ── DnD live-preview actions ──────────────────────────────────────────────
  /**
   * Called during onDragOver. Moves the dragged activity to the over target
   * (either a column droppable or another activity card).
   * Validates type constraints; silently skips if invalid.
   */
  moveActivityOver: (activeId: string, overId: string) => void;

  takeSnapshot: () => void;
  revertToSnapshot: () => void;
  clearSnapshot: () => void;
}

// ─── Initial state ────────────────────────────────────────────────────────────

const INIT_COLUMNS: Column[] = [
  { id: SOURCE_COLUMN_ID, type: 'source' },
  { id: 'col-step-1', type: 'step', stepNumber: 1 },
];

const INIT_ACTIVITIES: ColumnActivities = {
  [SOURCE_COLUMN_ID]: [],
  'col-step-1': [],
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useBuilderStore = create<BuilderStore>((set, get) => ({
  columns: INIT_COLUMNS,
  columnActivities: INIT_ACTIVITIES,
  automationName: 'Untitled Automation',
  dragSnapshot: null,

  // ── Computed ──────────────────────────────────────────────────────────────

  getColumnActivities: (columnId) => get().columnActivities[columnId] ?? [],

  getStepColumns: () => get().columns.filter((c) => c.type === 'step'),

  canAddColumn: () => {
    const stepCount = get().columns.filter((c) => c.type === 'step').length;
    return stepCount < MAX_STEP_COLUMNS;
  },

  canAddToColumn: (columnId) => {
    const count = (get().columnActivities[columnId] ?? []).length;
    return count < MAX_ACTIVITIES_PER_COLUMN;
  },

  isSourceCol: (columnId) =>
    get().columns.find((c) => c.id === columnId)?.type === 'source',

  getActivityLabel: (activityId, columnId) => {
    const col = get().columns.find((c) => c.id === columnId);
    const activities = get().columnActivities[columnId] ?? [];
    const idx = activities.findIndex((a) => a.id === activityId);
    if (col?.type === 'source') return `S.${idx + 1}`;
    const stepNum = col?.stepNumber ?? 0;
    return `${stepNum}.${idx + 1}`;
  },

  findActivity: (activityId) => {
    for (const col of get().columns) {
      const acts = get().columnActivities[col.id] ?? [];
      const activity = acts.find((a) => a.id === activityId);
      if (activity) return { activity, columnId: col.id };
    }
    return null;
  },

  // ── Automation ────────────────────────────────────────────────────────────

  setAutomationName: (name) => set({ automationName: name }),

  // ── Columns ───────────────────────────────────────────────────────────────

  addColumn: () => {
    const { columns, columnActivities, canAddColumn } = get();
    if (!canAddColumn()) return;
    const stepCount = columns.filter((c) => c.type === 'step').length;
    const newId = `col-step-${uid()}`;
    set({
      columns: [...columns, { id: newId, type: 'step', stepNumber: stepCount + 1 }],
      columnActivities: { ...columnActivities, [newId]: [] },
    });
  },

  insertColumnAfter: (afterColumnId) => {
    const { columns, columnActivities, canAddColumn } = get();
    if (!canAddColumn()) return;
    const afterIdx = columns.findIndex((c) => c.id === afterColumnId);
    if (afterIdx < 0) return;
    const newId = `col-step-${uid()}`;
    const newCol = { id: newId, type: 'step' as const, stepNumber: 0 };
    const updated = [...columns];
    updated.splice(afterIdx + 1, 0, newCol);
    // Re-number all step columns sequentially
    let stepNum = 0;
    const renumbered = updated.map((c) =>
      c.type === 'step' ? { ...c, stepNumber: ++stepNum } : c
    );
    set({
      columns: renumbered,
      columnActivities: { ...columnActivities, [newId]: [] },
    });
  },

  removeColumn: (columnId) => {
    const { columns, columnActivities } = get();
    const col = columns.find((c) => c.id === columnId);
    if (!col || col.type === 'source') return;
    const filtered = columns.filter((c) => c.id !== columnId);
    // Re-number step columns sequentially
    let stepNum = 0;
    const renumbered = filtered.map((c) => {
      if (c.type === 'step') return { ...c, stepNumber: ++stepNum };
      return c;
    });
    const newActs = { ...columnActivities };
    delete newActs[columnId];
    set({ columns: renumbered, columnActivities: newActs });
  },

  // ── Activities ────────────────────────────────────────────────────────────

  addActivity: (columnId, kind, overActivityId) => {
    const { columns, columnActivities, canAddToColumn } = get();
    const col = columns.find((c) => c.id === columnId);
    if (!col) return null;

    // Type constraint: source column ↔ source kinds only
    if (col.type === 'source' && !isSourceKind(kind)) return null;
    if (col.type === 'step' && isSourceKind(kind)) return null;

    if (!canAddToColumn(columnId)) return null;

    const newActivity: Activity = {
      id: uid(),
      columnId,
      kind,
      config: { selectedOptionId: null },
      collapsed: false,
      justAdded: true,
    };

    const existing = [...(columnActivities[columnId] ?? [])];

    if (overActivityId) {
      const overIdx = existing.findIndex((a) => a.id === overActivityId);
      if (overIdx >= 0) {
        existing.splice(overIdx + 1, 0, newActivity);
      } else {
        existing.push(newActivity);
      }
    } else {
      existing.push(newActivity);
    }

    set({ columnActivities: { ...columnActivities, [columnId]: existing } });
    return newActivity.id;
  },

  removeActivity: (activityId, columnId) => {
    const { columnActivities } = get();
    const updated = (columnActivities[columnId] ?? []).filter((a) => a.id !== activityId);
    set({ columnActivities: { ...columnActivities, [columnId]: updated } });
  },

  duplicateActivity: (activityId, columnId) => {
    const { columnActivities, canAddToColumn } = get();
    if (!canAddToColumn(columnId)) return;
    const acts = columnActivities[columnId] ?? [];
    const idx = acts.findIndex((a) => a.id === activityId);
    if (idx < 0) return;
    const original = acts[idx];
    const duplicate: Activity = {
      ...original,
      id: uid(),
      justAdded: true,
      collapsed: false,
    };
    const newActs = [...acts];
    newActs.splice(idx + 1, 0, duplicate);
    set({ columnActivities: { ...columnActivities, [columnId]: newActs } });
  },

  updateActivityConfig: (activityId, columnId, optionId) => {
    const { columnActivities } = get();
    const updated = (columnActivities[columnId] ?? []).map((a) =>
      a.id === activityId
        ? { ...a, config: { selectedOptionId: optionId } }
        : a
    );
    set({ columnActivities: { ...columnActivities, [columnId]: updated } });
  },

  updateActivityName: (activityId, columnId, name) => {
    const { columnActivities } = get();
    const trimmed = name.trim();
    const updated = (columnActivities[columnId] ?? []).map((a) =>
      a.id === activityId
        ? { ...a, customName: trimmed || undefined }
        : a
    );
    set({ columnActivities: { ...columnActivities, [columnId]: updated } });
  },

  saveSourceConfig: (activityId, columnId, patch) => {
    const { columnActivities } = get();
    const updated = (columnActivities[columnId] ?? []).map((a) =>
      a.id === activityId
        ? { ...a, config: { ...a.config, ...patch }, collapsed: true }
        : a
    );
    set({ columnActivities: { ...columnActivities, [columnId]: updated } });
  },

  toggleCollapse: (activityId, columnId) => {
    const { columnActivities } = get();
    const updated = (columnActivities[columnId] ?? []).map((a) =>
      a.id === activityId ? { ...a, collapsed: !a.collapsed } : a
    );
    set({ columnActivities: { ...columnActivities, [columnId]: updated } });
  },

  clearJustAdded: (activityId, columnId) => {
    const { columnActivities } = get();
    const updated = (columnActivities[columnId] ?? []).map((a) =>
      a.id === activityId ? { ...a, justAdded: false } : a
    );
    set({ columnActivities: { ...columnActivities, [columnId]: updated } });
  },

  // ── DnD ───────────────────────────────────────────────────────────────────

  moveActivityOver: (activeId, overId) => {
    const { columns, columnActivities } = get();

    // Locate the active activity
    let activeColumnId: string | null = null;
    for (const col of columns) {
      if ((columnActivities[col.id] ?? []).some((a) => a.id === activeId)) {
        activeColumnId = col.id;
        break;
      }
    }
    if (!activeColumnId) return;

    const activeActivity = (columnActivities[activeColumnId] ?? []).find(
      (a) => a.id === activeId
    );
    if (!activeActivity) return;

    // Resolve target column
    const overIsColumn = columns.some((c) => c.id === overId);
    let overColumnId: string | null = null;
    let overActivityIndex = -1;

    if (overIsColumn) {
      overColumnId = overId;
      overActivityIndex = (columnActivities[overId] ?? []).length;
    } else {
      for (const col of columns) {
        const acts = columnActivities[col.id] ?? [];
        const idx = acts.findIndex((a) => a.id === overId);
        if (idx >= 0) {
          overColumnId = col.id;
          overActivityIndex = idx;
          break;
        }
      }
    }
    if (!overColumnId) return;

    // Validate type constraints
    const overCol = columns.find((c) => c.id === overColumnId);
    if (!overCol) return;
    if (overCol.type === 'source' && !isSourceKind(activeActivity.kind)) return;
    if (overCol.type === 'step' && isSourceKind(activeActivity.kind)) return;

    // Check capacity only when moving INTO a new column
    if (
      overColumnId !== activeColumnId &&
      (columnActivities[overColumnId] ?? []).length >= MAX_ACTIVITIES_PER_COLUMN
    )
      return;

    const newActs = { ...columnActivities };

    if (activeColumnId === overColumnId) {
      // Same-column reorder
      const acts = [...(newActs[activeColumnId] ?? [])];
      const activeIdx = acts.findIndex((a) => a.id === activeId);
      if (activeIdx !== overActivityIndex && overActivityIndex >= 0) {
        newActs[activeColumnId] = arrayMove(acts, activeIdx, overActivityIndex);
      }
    } else {
      // Cross-column move
      const sourceActs = [...(newActs[activeColumnId] ?? [])];
      const targetActs = [...(newActs[overColumnId] ?? [])];
      const activeIdx = sourceActs.findIndex((a) => a.id === activeId);
      const [moved] = sourceActs.splice(activeIdx, 1);
      const insertAt = overActivityIndex >= 0 ? overActivityIndex : targetActs.length;
      targetActs.splice(insertAt, 0, { ...moved, columnId: overColumnId });
      newActs[activeColumnId] = sourceActs;
      newActs[overColumnId] = targetActs;
    }

    set({ columnActivities: newActs });
  },

  takeSnapshot: () => {
    const { columns, columnActivities } = get();
    const snap: ColumnActivities = {};
    for (const [id, acts] of Object.entries(columnActivities)) {
      snap[id] = acts.map((a) => ({ ...a, config: { ...a.config } }));
    }
    set({ dragSnapshot: { columns: [...columns], columnActivities: snap } });
  },

  revertToSnapshot: () => {
    const { dragSnapshot } = get();
    if (dragSnapshot) {
      set({
        columns: dragSnapshot.columns,
        columnActivities: dragSnapshot.columnActivities,
        dragSnapshot: null,
      });
    }
  },

  clearSnapshot: () => set({ dragSnapshot: null }),
}));

// ─── Selector shortcuts ───────────────────────────────────────────────────────
export const selectColumns = (s: BuilderStore) => s.columns;
export const selectAutomationName = (s: BuilderStore) => s.automationName;
export const selectCanAddColumn = (s: BuilderStore) => s.canAddColumn();
