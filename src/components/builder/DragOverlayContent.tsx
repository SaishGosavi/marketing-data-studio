import { ACTIVITY_META, ACTIVITY_OPTIONS } from '@/constants/builder';
import type { AnyDragData } from '@/types/builder';
import { ActivityIcon } from './ActivityIcon';

interface DragOverlayContentProps {
  dragData: AnyDragData;
}

export function DragOverlayContent({ dragData }: DragOverlayContentProps) {
  if (dragData.type === 'palette-item') {
    const meta = ACTIVITY_META[dragData.kind];
    return (
      <div className="overlay-palette-pill">
        <div
          className="palette-item-chip"
          style={{ background: meta.iconColor }}
        >
          <ActivityIcon kind={dragData.kind} size={13} color="#ffffff" />
        </div>
        <span className="overlay-palette-label">{meta.label}</span>
      </div>
    );
  }

  // Existing activity card ghost
  const meta = ACTIVITY_META[dragData.kind];
  const options = ACTIVITY_OPTIONS[dragData.kind];
  const firstOpt = options[0];

  return (
    <div className="overlay-card" style={{ backgroundColor: meta.cardTint }}>
      <div className="card-row">
        <div className="card-chevron" style={{ color: '#c9c7c5' }} aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
        <div
          className="card-icon-chip"
          style={{ background: meta.iconColor }}
        >
          <ActivityIcon kind={dragData.kind} size={13} color="#ffffff" />
        </div>
        <div className="card-text">
          <div className="card-name">{meta.label}</div>
          {firstOpt && (
            <div className="card-subtitle" style={{ opacity: 0.5 }}>
              {firstOpt.label}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
