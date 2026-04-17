import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { ChevronDown, Search } from 'lucide-react';
import { ACTIVITY_META } from '@/constants/builder';
import { PALETTE_SECTIONS } from '@/data/activityCatalog';
import type { ActivityKind, PaletteItemDragData } from '@/types/builder';
import { ActivityIcon } from './ActivityIcon';

// ─── Single palette item — SLDS media_center pattern ─────────────────────────

function PaletteItem({ kind }: { kind: ActivityKind }) {
  const meta = ACTIVITY_META[kind];

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette::${kind}`,
    data: { type: 'palette-item', kind } satisfies PaletteItemDragData,
  });

  return (
    <div
      ref={setNodeRef}
      className={`palette-item${isDragging ? ' is-dragging' : ''}`}
      {...listeners}
      {...attributes}
      title={`Drag "${meta.label}" onto a column`}
      role="button"
      aria-label={meta.label}
    >
      {/* SLDS icon_container with category color */}
      <span
        className="palette-item-chip"
        style={{ background: meta.iconColor }}
        aria-hidden="true"
      >
        <ActivityIcon kind={kind} size={13} color="#ffffff" />
      </span>

      {/* SLDS text-body_regular */}
      <span className="palette-item-label">{meta.label}</span>
    </div>
  );
}

// ─── Collapsible section — SLDS slds-section pattern ─────────────────────────

function PaletteSection({
  label,
  kinds,
  filter,
}: {
  label: string;
  kinds: ActivityKind[];
  filter: string;
}) {
  const [open, setOpen] = useState(true);

  const visible = filter
    ? kinds.filter((k) =>
        ACTIVITY_META[k].label.toLowerCase().includes(filter.toLowerCase())
      )
    : kinds;

  if (visible.length === 0) return null;

  return (
    <div className="palette-section">
      {/* SLDS section__title toggle button */}
      <button
        className="palette-section-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={`palette-section-${label}`}
      >
        <ChevronDown
          size={12}
          className={`palette-section-chevron ${open ? 'open' : 'closed'}`}
          aria-hidden="true"
        />
        <span className="palette-section-label">{label}</span>
      </button>

      {open && (
        <div
          id={`palette-section-${label}`}
          className="palette-items"
          role="list"
        >
          {visible.map((kind) => (
            <PaletteItem key={kind} kind={kind} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Full palette panel — SLDS panel_docked-left ─────────────────────────────

export function ActivityPalette() {
  const [query, setQuery] = useState('');

  return (
    <aside
      className="activity-palette"
      aria-label="Activity palette"
    >
      {/* Panel header — SLDS panel__header */}
      <div className="palette-title-row">
        <h2 className="palette-title">Activities</h2>
      </div>

      {/* Search — SLDS input-has-icon_left */}
      <div className="palette-search-wrap">
        <div className="palette-search">
          <Search
            size={14}
            className="palette-search-icon"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Search for Elements…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search activities"
          />
        </div>
      </div>

      {/* Scrollable sections — SLDS section list */}
      <div
        className="palette-scroll"
        role="navigation"
        aria-label="Activity sections"
      >
        {PALETTE_SECTIONS.map((section) => (
          <PaletteSection
            key={section.id}
            label={section.title}
            kinds={section.kinds}
            filter={query}
          />
        ))}
      </div>
    </aside>
  );
}
