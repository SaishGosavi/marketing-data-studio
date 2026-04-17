import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useBuilderStore } from '@/state/builderStore';
import { MAX_STEP_COLUMNS } from '@/constants/builder';
import { StepColumn } from './StepColumn';

interface BuilderCanvasProps {
  isDragActive: boolean;
  dragKind?: string;
}

// ─── Step Insert Gap ───────────────────────────────────────────────────────────
//
// Renders in the 16px space between two consecutive step columns.
// On hover: reveals a light-blue vertical line + circular plus button.
// On click: inserts a blank step column between the two.

function StepInsertGap({ afterColumnId }: { afterColumnId: string }) {
  const [hovered, setHovered] = useState(false);
  const insertColumnAfter = useBuilderStore((s) => s.insertColumnAfter);
  const canAdd = useBuilderStore((s) => s.canAddColumn());

  const showHint = hovered && canAdd;

  return (
    <div
      className={`step-insert-gap${showHint ? ' is-hovered' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-hidden="true"
    >
      <div className="step-insert-gap__line" />
      {showHint && (
        <button
          className="step-insert-gap__btn"
          onClick={() => insertColumnAfter(afterColumnId)}
          tabIndex={-1}
          title="Insert step here"
        >
          <Plus size={10} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}

// ─── Builder Canvas ────────────────────────────────────────────────────────────
//
// Pure renderer — no DnD logic here. DndContext lives in BuilderPage so
// ActivityPalette (useDraggable) and column droppables share the same context.

export function BuilderCanvas({ isDragActive, dragKind }: BuilderCanvasProps) {
  const columns      = useBuilderStore((s) => s.columns);
  const canAddColumn = useBuilderStore((s) => s.canAddColumn());
  const addColumn    = useBuilderStore((s) => s.addColumn);

  const sourceColumns = columns.filter((c) => c.type === 'source');
  const stepColumns   = columns.filter((c) => c.type === 'step');

  return (
    <div
      className={`canvas-scroll-area${isDragActive ? ' is-dragging-active' : ''}`}
      aria-label="Automation builder canvas"
    >
      <div className="canvas-columns-row">
        {/* Source column(s) */}
        {sourceColumns.map((col) => (
          <StepColumn
            key={col.id}
            column={col}
            isDragActive={isDragActive}
            dragKind={dragKind}
          />
        ))}

        {/* Spacer between source and first step */}
        {stepColumns.length > 0 && <div className="canvas-col-spacer" />}

        {/* Step columns — with insert-gap between each consecutive pair */}
        {stepColumns.map((col, i) => (
          <div key={col.id} className="canvas-step-slot">
            {i > 0 && (
              <StepInsertGap afterColumnId={stepColumns[i - 1].id} />
            )}
            <StepColumn
              column={col}
              isDragActive={isDragActive}
              dragKind={dragKind}
            />
          </div>
        ))}

        {/* Spacer between last step and add button */}
        {stepColumns.length > 0 && <div className="canvas-col-spacer" />}

        {/* Add step column — SLDS button_icon-border circular */}
        <button
          className="add-col-circle"
          onClick={addColumn}
          disabled={!canAddColumn}
          title={
            !canAddColumn
              ? `Maximum ${MAX_STEP_COLUMNS} step columns reached`
              : 'Add step column'
          }
          aria-label="Add step column"
        >
          <Plus size={16} strokeWidth={2.5} />
        </button>

        {!canAddColumn && (
          <span
            style={{
              alignSelf: 'center',
              fontSize: 11,
              color: '#939291',
              whiteSpace: 'nowrap',
              marginLeft: -6,
              fontWeight: 500,
            }}
            aria-live="polite"
          >
            Max {MAX_STEP_COLUMNS} steps
          </span>
        )}
      </div>
    </div>
  );
}
