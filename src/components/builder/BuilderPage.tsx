import { useCallback, useState } from 'react';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCenter,
  pointerWithin,
  rectIntersection,
  getFirstCollision,
  useSensor,
  useSensors,
  UniqueIdentifier,
} from '@dnd-kit/core';
import type { CollisionDetection } from '@dnd-kit/core';
import { useBuilderStore } from '@/state/builderStore';
import { MAX_ACTIVITIES_PER_COLUMN, isSourceKind } from '@/constants/builder';
import type { AnyDragData, PaletteItemDragData, ActivityDragData } from '@/types/builder';
import { ActivityPalette } from './ActivityPalette';
import { BuilderCanvas } from './BuilderCanvas';
import { BuilderHeader } from './BuilderHeader';
import { DragOverlayContent } from './DragOverlayContent';

// ─── Toast helper ─────────────────────────────────────────────────────────────

interface ToastMsg { id: string; text: string; variant: 'error' | 'warning'; }

function useToast() {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const push = useCallback((text: string, variant: ToastMsg['variant'] = 'error') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((p) => [...p, { id, text, variant }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 2800);
  }, []);
  return { toasts, push };
}

// ─── Builder Page ─────────────────────────────────────────────────────────────
//
// DndContext must live HERE so that ActivityPalette (with useDraggable hooks)
// and the canvas columns (with useDroppable / useSortable hooks) share the
// same context. Placing DndContext only inside BuilderCanvas means the palette
// draggables are outside the context and silently never register.

export function BuilderPage() {
  const columns = useBuilderStore((s) => s.columns);
  const columnActivities = useBuilderStore((s) => s.columnActivities);
  const addActivity = useBuilderStore((s) => s.addActivity);
  const moveActivityOver = useBuilderStore((s) => s.moveActivityOver);
  const findActivity = useBuilderStore((s) => s.findActivity);
  const takeSnapshot = useBuilderStore((s) => s.takeSnapshot);
  const revertToSnapshot = useBuilderStore((s) => s.revertToSnapshot);
  const clearSnapshot = useBuilderStore((s) => s.clearSnapshot);

  const { toasts, push: pushToast } = useToast();
  const [activeDrag, setActiveDrag] = useState<AnyDragData | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  // ── Collision detection ──────────────────────────────────────────────────
  // Smart 3-tier strategy:
  //  1. pointerWithin  — exact pointer-inside-droppable hit
  //  2. rectIntersection — catches near-edge drags
  //  3. closestCenter  — ultimate fallback
  //
  // For palette drags:  prefer column-level droppable (insert at end of column)
  // For activity drags: prefer card-level droppable (precise between-card sort),
  //                     fall back to column for empty columns
  const collisionDetection: CollisionDetection = useCallback((args) => {
    const columnIds = columns.map((c) => c.id);
    const dragData = args.active.data.current as AnyDragData | undefined;
    const isPaletteDrag = dragData?.type === 'palette-item';

    if (isPaletteDrag) {
      const pw = pointerWithin(args);
      if (pw.length > 0) {
        const colHit = pw.find((c) => columnIds.includes(c.id as string));
        return colHit ? [colHit] : pw;
      }
      const ri = rectIntersection(args);
      if (ri.length > 0) return ri;
      const cc = getFirstCollision(closestCenter(args));
      return cc ? [cc] : [];
    }

    // Activity card drag — prefer card-level hit for precise reordering
    const pw = pointerWithin(args);
    if (pw.length > 0) {
      const cardHit = pw.find((c) => !columnIds.includes(c.id as string));
      return cardHit ? [cardHit] : pw;
    }
    const ri = rectIntersection(args);
    if (ri.length > 0) {
      const colHit = ri.find((c) => columnIds.includes(c.id as string));
      return colHit ? [colHit] : ri;
    }
    const cc = getFirstCollision(closestCenter(args));
    return cc ? [cc] : [];
  }, [columns]);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const resolveTargetColumn = useCallback(
    (overId: UniqueIdentifier): string | null => {
      const id = overId as string;
      if (columns.some((c) => c.id === id)) return id;
      return findActivity(id)?.columnId ?? null;
    },
    [columns, findActivity]
  );

  // ── DnD event handlers ───────────────────────────────────────────────────

  const onDragStart = useCallback(({ active }: DragStartEvent) => {
    const data = active.data.current as AnyDragData | undefined;
    if (!data) return;
    setActiveDrag(data);
    if (data.type === 'activity') takeSnapshot();
  }, [takeSnapshot]);

  const onDragOver = useCallback(({ active, over }: DragOverEvent) => {
    if (!over) return;
    const data = active.data.current as AnyDragData | undefined;
    // Only live-preview for activity-card moves (not palette drops)
    if (!data || data.type !== 'activity') return;
    moveActivityOver(active.id as string, over.id as string);
  }, [moveActivityOver]);

  const onDragEnd = useCallback(({ active, over }: DragEndEvent) => {
    const data = active.data.current as AnyDragData | undefined;
    setActiveDrag(null);

    if (!over || !data) {
      if (data?.type === 'activity') revertToSnapshot();
      return;
    }

    // ── Palette item dropped onto a column ──
    if (data.type === 'palette-item') {
      const palData = data as PaletteItemDragData;
      const targetColId = resolveTargetColumn(over.id);
      if (!targetColId) return;

      const targetCol = columns.find((c) => c.id === targetColId);
      if (!targetCol) return;

      // Validate: source kinds → source column only
      if (targetCol.type === 'source' && !isSourceKind(palData.kind)) {
        pushToast('Starting Source only accepts Trigger, Schedule, or File Drop activities.');
        return;
      }
      // Validate: step kinds → step columns only
      if (targetCol.type === 'step' && isSourceKind(palData.kind)) {
        pushToast('Starting Sources can only be placed in the Starting Source column.');
        return;
      }

      const count = (columnActivities[targetColId] ?? []).length;
      if (count >= MAX_ACTIVITIES_PER_COLUMN) {
        pushToast('This column is full (max 10 activities).', 'warning');
        return;
      }

      // Determine whether the drop landed on an activity card (for insertion order)
      const overIsActivity = !columns.some((c) => c.id === (over.id as string));
      const overActId = overIsActivity ? (over.id as string) : undefined;
      const newId = addActivity(targetColId, palData.kind, overActId);
      if (!newId) pushToast('Could not add activity.', 'warning');

    // ── Existing activity card moved between columns ──
    } else if (data.type === 'activity') {
      clearSnapshot();
    }
  }, [
    addActivity, clearSnapshot, columnActivities,
    columns, pushToast, resolveTargetColumn, revertToSnapshot,
  ]);

  const onDragCancel = useCallback(() => {
    if (activeDrag?.type === 'activity') revertToSnapshot();
    setActiveDrag(null);
  }, [activeDrag, revertToSnapshot]);

  // ── Derived drag metadata for visual feedback ──────────────────────────

  const activeDragKind =
    activeDrag?.type === 'palette-item'
      ? activeDrag.kind
      : activeDrag?.type === 'activity'
      ? (activeDrag as ActivityDragData).kind
      : undefined;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
    >
      <div className="builder-page">
        <BuilderHeader />
        <div className="builder-body">
          {/* ActivityPalette must be INSIDE DndContext — its useDraggable hooks
              need to register with the same context as the canvas droppables */}
          <ActivityPalette />
          <div className="builder-canvas">
            <BuilderCanvas
              isDragActive={!!activeDrag}
              dragKind={activeDragKind}
            />
          </div>
        </div>
      </div>

      {/* DragOverlay renders in a portal at document.body */}
      <DragOverlay dropAnimation={{ duration: 160, easing: 'ease' }}>
        {activeDrag ? <DragOverlayContent dragData={activeDrag} /> : null}
      </DragOverlay>

      {/* Toast notifications — SLDS notify_toast pattern */}
      {toasts.length > 0 && (
        <div className="toast-stack" role="region" aria-label="Notifications" aria-live="assertive">
          {toasts.map((t) => (
            <div key={t.id} className={`toast-item ${t.variant}`}>
              {t.variant === 'error'
                ? <AlertCircle size={16} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
                : <AlertTriangle size={16} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
              }
              <span>{t.text}</span>
            </div>
          ))}
        </div>
      )}
    </DndContext>
  );
}
