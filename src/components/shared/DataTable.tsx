/**
 * SLDSDataTable
 *
 * React implementation of the SLDS 2 slds-data-table web component.
 * Markup follows the SLDS data-tables blueprint exactly:
 *   https://www.lightningdesignsystem.com/components/data-tables/
 *
 * Attributes modelled after the <slds-data-table> web component:
 *   view="base"
 *   default-sort-direction="asc"
 *   sorted-by, sorted-direction
 *   show-action-menu
 *
 * Sort icons use the SLDS utility sprite (public/utility-sprite.svg).
 */

import { useState, useId } from 'react';

// ─── SLDS Utility Icon (uses /utility-sprite.svg) ─────────────────────────────

function SLDSIcon({
  name,
  className = '',
  size = 'x-small',
  ariaHidden = true,
}: {
  name: string;
  className?: string;
  size?: 'xx-small' | 'x-small' | 'small' | 'medium' | 'large';
  ariaHidden?: boolean;
}) {
  return (
    <svg
      className={`slds-icon slds-icon_${size} ${className}`}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <use href={`/utility-sprite.svg#${name}`} />
    </svg>
  );
}

// ─── Column definition (mirrors lightning-datatable columns API) ──────────────

export interface DataTableColumn<T = object> {
  /** Unique field key — maps to a property of the data row */
  fieldName: keyof T | string;
  /** Column header label */
  label: string;
  /** Column type controls default rendering */
  type?: 'text' | 'button' | 'url' | 'badge' | 'action' | 'custom';
  sortable?: boolean;
  width?: string;
  /** Custom cell renderer — receives the row */
  render?: (row: T, index: number) => React.ReactNode;
  /** For type='action': list of menu items */
  rowActions?: Array<{ name: string; label: string; iconName?: string }>;
  /** Mark this column as fixed-width / shrink-to-content */
  cellShrink?: boolean;
}

// ─── SLDSDataTable props (mirrors slds-data-table attributes) ─────────────────

export interface SLDSDataTableProps<T extends object> {
  /** Unique key field for row identity */
  keyField: keyof T | string;
  data: T[];
  columns: DataTableColumn<T>[];

  /** slds-data-table: view="base" | "fixed" */
  view?: 'base' | 'fixed';
  /** slds-data-table: default-sort-direction */
  defaultSortDirection?: 'asc' | 'desc';
  /** slds-data-table: sorted-by */
  sortedBy?: string;
  /** slds-data-table: sorted-direction */
  sortedDirection?: 'asc' | 'desc';
  /** Fired when a sortable column header is clicked */
  onSort?: (fieldName: string, direction: 'asc' | 'desc') => void;

  /** slds-data-table: show-action-menu */
  showActionMenu?: boolean;
  /** Fired when a row action is selected */
  onRowAction?: (action: string, row: T) => void;

  /** Row selection */
  selectedRows?: unknown[];
  onRowSelect?: (key: unknown, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;

  /** Accessibility label for the table */
  ariaLabel?: string;

  /** Extra CSS class on the <table> */
  tableClassName?: string;
}

// ─── Checkbox (SLDS checkbox blueprint) ──────────────────────────────────────

function SLDSCheckbox({
  id,
  label,
  checked,
  indeterminate,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="slds-checkbox" htmlFor={id}>
      <input
        type="checkbox"
        id={id}
        checked={checked}
        ref={(el) => {
          if (el) el.indeterminate = !!indeterminate;
        }}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="slds-checkbox_faux" />
      <span className="slds-assistive-text">{label}</span>
    </label>
  );
}

// ─── Sort icon (uses SLDS utility sprite #arrowdown) ─────────────────────────

function SortIcon({ visible }: { visible: boolean }) {
  return (
    <span
      className={`slds-icon_container slds-icon-utility-arrowdown slds-is-sortable__icon slds-icon_x-small`}
      style={{ opacity: visible ? 1 : 0.4 }}
    >
      <SLDSIcon name="arrowdown" size="x-small" className="slds-icon-text-default slds-is-sortable__icon" />
      <span className="slds-assistive-text">:</span>
    </span>
  );
}

// ─── Row action menu ──────────────────────────────────────────────────────────

function RowActionCell<T extends object>({
  row,
  actions,
  onRowAction,
}: {
  row: T;
  actions: Array<{ name: string; label: string }>;
  onRowAction?: (action: string, row: T) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`slds-dropdown-trigger slds-dropdown-trigger_click${open ? ' slds-is-open' : ''}`}>
      <button
        type="button"
        className="slds-button slds-button_icon slds-button_icon-border-filled slds-button_icon-x-small"
        title="Show actions"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      >
        <SLDSIcon name="down" size="x-small" className="slds-button__icon" />
        <span className="slds-assistive-text">Show actions</span>
      </button>
      {open && (
        <div className="slds-dropdown slds-dropdown_right slds-dropdown_actions">
          <ul className="slds-dropdown__list" role="menu">
            {actions.map((action) => (
              <li key={action.name} className="slds-dropdown__item" role="presentation">
                <button
                  type="button"
                  role="menuitem"
                  className="slds-dropdown__item"
                  onClick={() => {
                    setOpen(false);
                    onRowAction?.(action.name, row);
                  }}
                >
                  <span className="slds-truncate" title={action.label}>
                    {action.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Main SLDSDataTable component ─────────────────────────────────────────────

export function SLDSDataTable<T extends object>({
  keyField,
  data,
  columns,
  view = 'base',
  defaultSortDirection = 'asc',
  sortedBy: sortedByProp,
  sortedDirection: sortedDirectionProp,
  onSort,
  showActionMenu = false,
  onRowAction,
  selectedRows: selectedRowsProp,
  onRowSelect,
  onSelectAll,
  ariaLabel = 'Data table',
  tableClassName = '',
}: SLDSDataTableProps<T>) {
  const uid = useId();

  // ── Internal sort state (used when no external sort is provided) ──
  const [internalSortBy, setInternalSortBy] = useState<string | undefined>(sortedByProp);
  const [internalSortDir, setInternalSortDir] = useState<'asc' | 'desc'>(
    sortedDirectionProp ?? defaultSortDirection
  );

  const sortedBy        = sortedByProp        ?? internalSortBy;
  const sortedDirection = sortedDirectionProp ?? internalSortDir;

  // ── Internal selection state ──
  const [internalSelected, setInternalSelected] = useState<Set<unknown>>(new Set(selectedRowsProp ?? []));
  const selected = selectedRowsProp ? new Set(selectedRowsProp) : internalSelected;

  const allSelected  = data.length > 0 && data.every((r) => selected.has((r as Record<string, unknown>)[keyField as string]));
  const someSelected = !allSelected && data.some((r) => selected.has((r as Record<string, unknown>)[keyField as string]));

  // ── Sort handler ──
  function handleSort(fieldName: string) {
    const newDir: 'asc' | 'desc' =
      sortedBy === fieldName
        ? sortedDirection === 'asc' ? 'desc' : 'asc'
        : defaultSortDirection;

    if (!sortedByProp) {
      setInternalSortBy(fieldName);
      setInternalSortDir(newDir);
    }
    onSort?.(fieldName, newDir);
  }

  // ── Internal sort of data when uncontrolled ──
  const sortedData =
    !sortedByProp && internalSortBy
      ? [...data].sort((a, b) => {
          const av = String((a as Record<string, unknown>)[internalSortBy] ?? '').toLowerCase();
          const bv = String((b as Record<string, unknown>)[internalSortBy] ?? '').toLowerCase();
          const cmp = av.localeCompare(bv);
          return internalSortDir === 'asc' ? cmp : -cmp;
        })
      : data;

  // ── Selection handlers ──
  function handleSelectAll(checked: boolean) {
    if (!selectedRowsProp) {
      setInternalSelected(checked ? new Set(data.map((r) => (r as Record<string, unknown>)[keyField as string])) : new Set());
    }
    onSelectAll?.(checked);
  }

  function handleRowSelect(key: unknown, checked: boolean) {
    if (!selectedRowsProp) {
      setInternalSelected((prev) => {
        const next = new Set(prev);
        checked ? next.add(key) : next.delete(key);
        return next;
      });
    }
    onRowSelect?.(key, checked);
  }

  // ── Determine aria-sort attribute ──
  function ariaSortFor(fieldName: string): React.AriaAttributes['aria-sort'] {
    if (sortedBy !== fieldName) return 'none';
    return sortedDirection === 'asc' ? 'ascending' : 'descending';
  }

  // ── Action columns from column defs ──
  const actionColumns = columns.filter((c) => c.type === 'action');
  const visibleColumns = columns.filter((c) => c.type !== 'action');

  return (
    <table
      className={[
        'slds-table',
        'slds-table_bordered',
        'slds-table_fixed-layout',
        'slds-table_cell-buffer',
        view === 'fixed' ? 'slds-table_col-bordered' : '',
        tableClassName,
      ]
        .filter(Boolean)
        .join(' ')}
      role="grid"
      aria-label={ariaLabel}
      aria-multiselectable="true"
    >
      {/* ── THEAD ── */}
      <thead>
        <tr className="slds-line-height_reset">
          {/* Select-all checkbox */}
          <th
            scope="col"
            className="slds-cell-shrink"
            style={{ width: '2.75rem' }}
            aria-label="Select all rows"
          >
            <div className="slds-th__action slds-th__action_form">
              <SLDSCheckbox
                id={`${uid}-selectall`}
                label="Select All"
                checked={allSelected}
                indeterminate={someSelected}
                onChange={handleSelectAll}
              />
            </div>
          </th>

          {/* Data column headers */}
          {visibleColumns.map((col) => {
            const isSorted  = sortedBy === col.fieldName;
            const thClasses = [
              col.sortable ? 'slds-is-sortable' : '',
              col.sortable && isSorted ? 'slds-is-sorted' : '',
              col.sortable && isSorted ? `slds-is-sorted_${sortedDirection}` : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <th
                key={String(col.fieldName)}
                scope="col"
                className={thClasses || undefined}
                aria-sort={col.sortable ? ariaSortFor(String(col.fieldName)) : undefined}
                style={col.width ? { width: col.width } : undefined}
              >
                {col.sortable ? (
                  <button
                    type="button"
                    className="slds-th__action slds-text-link_reset"
                    onClick={() => handleSort(String(col.fieldName))}
                  >
                    <span className="slds-assistive-text">Sort by: </span>
                    <div className="slds-grid slds-grid_vertical-align-center slds-has-flexi-truncate">
                      <span className="slds-truncate" title={col.label}>
                        {col.label}
                      </span>
                      <SortIcon visible={isSorted} />
                    </div>
                  </button>
                ) : (
                  <div className="slds-truncate" title={col.label}>
                    {col.label}
                  </div>
                )}
              </th>
            );
          })}

          {/* Action column header */}
          {(showActionMenu || actionColumns.length > 0) && (
            <th scope="col" className="slds-cell-shrink" style={{ width: '2.75rem' }}>
              <span className="slds-assistive-text">Actions</span>
            </th>
          )}
        </tr>
      </thead>

      {/* ── TBODY ── */}
      <tbody>
        {sortedData.map((row, rowIndex) => {
          const rowKey      = (row as Record<string, unknown>)[keyField as string];
          const isSelected  = selected.has(rowKey);

          return (
            <tr
              key={String(rowKey)}
              className={`slds-hint-parent${isSelected ? ' slds-is-selected' : ''}`}
              aria-selected={isSelected}
            >
              {/* Row checkbox */}
              <td
                role="gridcell"
                className="slds-cell-shrink"
                style={{ width: '2.75rem' }}
              >
                <SLDSCheckbox
                  id={`${uid}-row-${rowIndex}`}
                  label={`Select row ${rowIndex + 1}`}
                  checked={isSelected}
                  onChange={(checked) => handleRowSelect(rowKey, checked)}
                />
              </td>

              {/* Data cells */}
              {visibleColumns.map((col) => {
                const cellValue = (row as Record<string, unknown>)[col.fieldName as string];

                let content: React.ReactNode;

                if (col.render) {
                  content = col.render(row, rowIndex);
                } else if (col.type === 'badge') {
                  content = cellValue as React.ReactNode;
                } else {
                  content = (
                    <div className="slds-truncate" title={String(cellValue ?? '')}>
                      {cellValue as React.ReactNode}
                    </div>
                  );
                }

                return (
                  <td
                    key={String(col.fieldName)}
                    role="gridcell"
                    data-label={col.label}
                  >
                    {content}
                  </td>
                );
              })}

              {/* Row action cell */}
              {(showActionMenu || actionColumns.length > 0) && (
                <td
                  role="gridcell"
                  className="slds-cell-shrink"
                  style={{ width: '2.75rem' }}
                >
                  <RowActionCell
                    row={row}
                    actions={
                      actionColumns[0]?.rowActions ?? [
                        { name: 'view',   label: 'View'   },
                        { name: 'edit',   label: 'Edit'   },
                        { name: 'delete', label: 'Delete' },
                      ]
                    }
                    onRowAction={onRowAction}
                  />
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
