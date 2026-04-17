# Marketing Data Studio — Workflow Builder Implementation Prompt

Share this document with another Cursor window or developer to implement drag-and-drop from the Activities sidebar into columns, with correct step numbering and JSON-serializable state.

---

## Project summary

Build a **Marketing Data Studio–style workflow builder**: a left **Activities** panel and a horizontal **canvas** of columns. Users **drag palette items** onto columns; dropped items become **nodes** in that column. State must be serializable to JSON for save/export.

---

## 1. Visual design (match reference)

- **Shell:** Dark top bar with breadcrumbs (`Marketing Data Studio / Untitled Automation`), secondary actions (settings, help), primary actions: **Run**, **Activate**, **Save** (Save = primary blue).
- **Left sidebar:** Fixed width (~280–320px), light surface, vertical scroll. Header **“Activities”** + search **“Search for Elements…”**. Two collapsible groups:
  - **Starting Sources:** Trigger (lightning), Schedule (clock), File Drop (folder) — distinct icon colors.
  - **Activities:** e.g. Run Data Stream, Run Data Transform, etc. — each row: small colored icon + label.
- **Canvas:** Full remaining width, **light grey** background (`~#f4f5f7`), **horizontal scroll** when many columns.
- **Columns:** White cards, rounded corners, soft shadow. Header strip with title; first column title pattern **“SOURCE — Starting Source”** (or equivalent); step columns **“Step N”** + **×** to remove (source column has no ×).
- **Drop zones:** Inside each column, a **dashed border** area; empty copy:
  - Source column: *“No activities. Drop a Trigger, Schedule, or File Drop here.”*
  - Step columns: *“No activities. Drag an activity from the panel.”*
- **Add step control:** A circular **+** between/after columns to append a new step column.

Use **Tailwind** (or project standard) for spacing, typography, and colors; keep contrast accessible.

---

## 2. Conceptual model (how the UI maps to data)

- **Palette items** are **templates** (type + label + icon metadata). Dragging does **not** move the sidebar row; it **clones** a new **node instance** into a column.
- **Columns:**
  - **Column 0 — Source (fixed):** Exactly one column, always present, cannot be deleted. Holds **at most one** starting source node (see rules below) OR allow multiple if product requires — **default spec: one source slot** (single trigger/schedule/file drop).
  - **Step columns (1..N):** Ordered list; user can **add** with **+** and **remove** with **×**. Each step column holds an **ordered list of activity nodes** (zero or more).

### Recommended state shape (central `useState` / reducer)

```ts
type PaletteItemType = 'trigger' | 'schedule' | 'file-drop' | 'activity';

type PaletteItemId = string; // e.g. 'trigger', 'run-data-stream'

type NodeInstance = {
  id: string;              // uuid per drop
  paletteItemId: PaletteItemId;
  category: 'starting-source' | 'activity';
  label: string;             // snapshot for display
  // optional: icon key, color token, config payload
};

type WorkflowState = {
  source: NodeInstance[];    // length 0 or 1 if single-slot source
  steps: NodeInstance[][];   // steps[i] = nodes in step column i
};
```

Export/save = `JSON.stringify(workflowState)`.

---

## 3. Column numbering (explicit rules)

- **Source column:** Not numbered as a “step”; label is always **Starting Source** (with optional **SOURCE** badge).
- **Step columns:** Displayed as **Step 1**, **Step 2**, … **Step N** where **N = `steps.length`**.
- **Adding a column:** **+** appends an empty array to `steps`. New column becomes **Step N** automatically because N is derived from array length — **do not store step numbers in state**; derive labels as `Step ${index + 1}`.
- **Removing a column:** **×** on step `k` removes `steps[k]`. **All nodes in that column are removed** (or confirm dialog — default: remove without dialog). **Remaining columns renumber** automatically because indices shift (old Step 3 becomes Step 2).
- **No gaps:** Step indices are always `0 .. steps.length-1` contiguous.

---

## 4. Drag-and-drop behavior (end-to-end)

**Libraries:** Use **@dnd-kit/core** (+ **@dnd-kit/sortable** if reordering within a column is required). Avoid deprecated `react-beautiful-dnd` unless already locked in.

### Drag sources

- Each sidebar item is a **`Draggable`** with `data: { kind: 'palette', category, paletteItemId, label }`.
- Palette items stay in the sidebar after drop (clone, not move).

### Drop targets

- Each column’s dashed area is a **`Droppable`** with `data: { kind: 'column', columnType: 'source' | 'step', stepIndex?: number }`.

### Validation (highlight + accept/reject)

| Palette category   | Allowed drop target                          |
|--------------------|----------------------------------------------|
| Starting Sources   | **Only** the **Source** column               |
| Activities         | **Only** **Step** columns (any step index)   |

- On **`onDragOver`**: if combination is valid, set **visual highlight** on that column’s drop zone (e.g. ring/border color, background tint).
- On **`onDragEnd`**: if `over` is null or invalid, **cancel** (no state change). If valid, **append** a new `NodeInstance` with `id: crypto.randomUUID()` to:
  - `source` if target is source column, **or**
  - `steps[stepIndex]` if target is a step column.

### Source column cardinality

If spec is **single source**, replacing or blocking a second drop: either **replace** existing source node or **reject** drop with a toast — state one behavior in code comments and implement consistently.

### Optional (phase 2)

Reorder nodes inside a column with sortable context; drag from column back to “delete” or to another column — not required for initial implementation unless needed.

---

## 5. Rendering dropped nodes

- Inside a column, below the drop zone (or integrated list): render **cards/chips** for each `NodeInstance` (icon + label), matching palette styling.
- Empty column: show placeholder text only.
- Consider a compact **remove node** control per instance (× on node) if users should clear without deleting the whole step — specify if desired.

---

## 6. Acceptance criteria (checklist)

1. Sidebar search filters palette items by label (client-side).
2. Collapsible **Starting Sources** / **Activities** sections.
3. Horizontal scroll canvas; columns laid out in a row.
4. **+** adds a new empty step; new step label is correct **Step N**.
5. **×** removes a step and **remaining steps renumber** with no manual number fields in state.
6. Drag from sidebar → valid column → node appears; invalid target → no change, no highlight as valid.
7. `WorkflowState` can be logged or exported as JSON.
8. Visual polish: empty dashed zones, filled state with nodes, highlighted valid drop target while dragging.

---

## 7. Implementation order

1. Layout + static palette + empty columns (no DnD).
2. Central state + add/remove step + derived step labels.
3. dnd-kit wiring: draggable palette, droppable columns, validation + highlight.
4. Drop handler → append `NodeInstance`; render nodes in columns.
5. Edge cases: invalid drops, single-source rule, scroll while dragging (PointerSensor / auto-scroll if needed).

---

## 8. Project context (fill in before sharing)

Add your stack here so the implementer matches your repo:

- **Framework:** (e.g. Next.js + React 18)
- **Package manager:** (npm / pnpm / yarn)
- **Constraint:** Prefer no new dependencies beyond `@dnd-kit/core` (and `@dnd-kit/sortable` if needed) unless necessary.
