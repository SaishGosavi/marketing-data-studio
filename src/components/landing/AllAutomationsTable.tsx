/**
 * AllAutomationsTable
 *
 * Page header markup taken directly from the starter kit
 * contacts.html and translated 1:1 to React JSX.
 *
 * LWC → React mapping used:
 *   lightning-icon                → <span slds-icon_container><svg><use href="…"/></svg></span>
 *   lightning-button variant=neutral  → <button class="slds-button slds-button_neutral">
 *   lightning-button-icon variant=border-filled → <button class="slds-button slds-button_icon slds-button_icon-border-filled">
 *   lightning-button-icon variant=bare          → <button class="slds-button slds-button_icon slds-button_icon-bare">
 *   lightning-button-group        → <div class="slds-button-group" role="group">
 *   lightning-input type=search   → SLDS slds-input search field
 *   lightning-datatable           → SLDSDataTable
 */
import { useState } from 'react';
import { AUTOMATIONS, type Automation, type AutomationStatus } from '@/data/automations';
import { useNavigationStore } from '@/state/navigationStore';
import { SLDSDataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { BtnIcon, LIcon } from '@/components/shared/LIcon';

// ─── Status badge (lightning-badge equivalent) ────────────────────────────────

function StatusBadge({ status }: { status: AutomationStatus }) {
  const cfg: Record<AutomationStatus, { bg: string; border: string; dot: string; color: string }> = {
    Active:  { bg: '#eaf9ee', border: '#2e844a', dot: '#2e844a', color: '#194e2c' },
    Paused:  { bg: '#fef7ec', border: '#dd7a01', dot: '#dd7a01', color: '#7a4504' },
    Errored: { bg: '#feefef', border: '#ba0517', dot: '#ba0517', color: '#700612' },
    Draft:   { bg: '#f3f2f2', border: '#706e6b', dot: '#706e6b', color: '#444343' },
  };
  const s = cfg[status] ?? cfg.Draft;
  return (
    <span
      className="at-badge"
      style={{ background: s.bg, borderColor: s.border, color: s.color }}
    >
      <span className="at-badge__dot" style={{ background: s.dot }} />
      {status}
    </span>
  );
}

// ─── Avatar (⚡ Avatar.svg — generic person icon) ─────────────────────────────

function Avatar({ name }: { name: string }) {
  return (
    <span
      className="slds-avatar slds-avatar_circle slds-avatar_x-small"
      title={name}
      aria-hidden="true"
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
    >
      {/* Inline SVG from Image Assets/⚡ Avatar.svg */}
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12Z"
          fill="#066AFE"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M17.5379 15.9231V16.4308C17.5379 17.0308 17.0302 17.5385 16.4302 17.5385H7.56863C6.96863 17.5385 6.46094 17.0308 6.46094 16.4308V15.9231C6.46094 14.5846 8.03017 13.7539 9.50709 13.1077L9.64555 13.0385C9.76094 12.9923 9.87632 12.9923 9.99171 13.0616C10.5917 13.4539 11.2609 13.6616 11.9763 13.6616C12.6917 13.6616 13.384 13.4308 13.9609 13.0616C14.0763 12.9923 14.1917 12.9923 14.3071 13.0385L14.4456 13.1077C15.9686 13.7539 17.5379 14.5616 17.5379 15.9231ZM11.9994 6.46143C13.5225 6.46143 14.7456 7.82297 14.7456 9.50758C14.7456 11.1922 13.5225 12.5537 11.9994 12.5537C10.4763 12.5537 9.25326 11.1922 9.25326 9.50758C9.25326 7.82297 10.4763 6.46143 11.9994 6.46143Z"
          fill="white"
        />
      </svg>
    </span>
  );
}

// ─── AllAutomationsTable ──────────────────────────────────────────────────────

interface Props { onNew: () => void }

export function AllAutomationsTable({ onNew }: Props) {
  const navigate = useNavigationStore((s) => s.navigate);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortedBy, setSortedBy]     = useState<keyof Automation>('name');
  const [sortDir, setSortDir]       = useState<'asc' | 'desc'>('asc');

  // ── Client-side filter (mirrors contacts.js filteredData getter) ──────────
  const filteredData = (() => {
    let rows = AUTOMATIONS;
    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      rows = rows.filter((a) =>
        a.name.toLowerCase().includes(t) ||
        a.createdBy.toLowerCase().includes(t) ||
        a.trigger.toLowerCase().includes(t),
      );
    }
    // ── Sort (mirrors contacts.js handleSort) ────────────────────────────────
    return [...rows].sort((a, b) => {
      const av = String(a[sortedBy] ?? '').toLowerCase();
      const bv = String(b[sortedBy] ?? '').toLowerCase();
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1  : -1;
      return 0;
    });
  })();

  // ── metaText getter (mirrors contacts.js) ────────────────────────────────
  const metaText = `${filteredData.length} item${filteredData.length !== 1 ? 's' : ''} • 12.54 GB Used`;

  // ── Column definitions (mirrors COLUMNS in contacts.js) ──────────────────
  const columns: DataTableColumn<Automation>[] = [
    {
      fieldName: 'name',
      label: 'Automation Name',
      sortable: true,
      render: (row) => (
        /* type: 'button', variant: 'base'  (starter kit pattern) */
        <button
          type="button"
          className="slds-button slds-button_base slds-truncate"
          style={{ color: '#0250d9', maxWidth: 200 }}
          onClick={() => navigate('details', row.id)}
          title={row.name}
        >
          {row.name}
        </button>
      ),
    },
    {
      fieldName: 'createdBy',
      label: 'Created By',
      sortable: true,
      render: (row) => (
        <div className="slds-media slds-media_small slds-media_center">
          <div className="slds-media__figure">
            <Avatar name={row.createdBy} />
          </div>
          <div className="slds-media__body slds-truncate" style={{ color: '#0250d9', fontSize: 13 }}>
            {row.createdBy}
          </div>
        </div>
      ),
    },
    {
      fieldName: 'trigger',
      label: 'Trigger',
      sortable: true,
    },
    {
      fieldName: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      fieldName: 'lastRun',
      label: 'Last Run',
      sortable: true,
    },
    {
      fieldName: '_actions' as keyof Automation,
      label: '',
      type: 'action',
      rowActions: [
        { name: 'view',   label: 'View'   },
        { name: 'edit',   label: 'Edit'   },
        { name: 'pause',  label: 'Pause'  },
        { name: 'delete', label: 'Delete' },
      ],
    },
  ];

  return (
    /* outer card wrapper */
    <div className="at-card">

      {/* ═══════════════════════════════════════════════════════════════════
          slds-page-header  — exact structure from starter-kit contacts.html
          (lightning-datatable page with slds-page-header blueprint)
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="slds-page-header at-page-header">

        {/* ── Row 1: title + actions ────────────────────────────────── */}
        <div className="slds-page-header__row">

          {/* slds-page-header__col-title */}
          <div className="slds-page-header__col-title">
            <div className="slds-media">

              {/* slds-media__figure  →  lightning-icon standard:robot */}
              <div className="slds-media__figure">
                <span
                  className="slds-icon_container slds-icon-standard-bot"
                  title="All Automations"
                >
                  <LIcon
                    sprite="standard"
                    name="bot"
                    size={32}
                    className="slds-icon_small"
                  />
                  <span className="slds-assistive-text">Automation</span>
                </span>
              </div>

              {/* slds-media__body  →  name + switcher */}
              <div className="slds-media__body">
                <div className="slds-page-header__name">

                  {/* slds-page-header__name-title */}
                  <div className="slds-page-header__name-title">
                    <h1>
                      <span className="slds-assistive-text">All Automations</span>
                      <span
                        className="slds-page-header__title slds-truncate"
                        title="All Automations"
                      >
                        All Automations
                      </span>
                    </h1>
                  </div>

                  {/* slds-page-header__name-switcher  →  lightning-button-icon variant=bare icon=utility:down */}
                  <div className="slds-page-header__name-switcher slds-is-relative slds-m-bottom_x-small">
                    <button
                      type="button"
                      className="slds-button slds-button_icon slds-button_icon-bare"
                      title="Switch list view"
                      aria-label="Switch list view"
                    >
                      <LIcon name="chevrondown" size={12} />
                      <span className="slds-assistive-text">Switch list view</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* slds-page-header__col-actions */}
          <div className="slds-page-header__col-actions">
            <div className="slds-page-header__controls">
              <div className="slds-page-header__control">

                {/* lightning-button-group  →  New (split button) */}
                <div className="slds-button-group-list" role="group">
                  {/* lightning-button label="New" variant="neutral" */}
                  <button
                    type="button"
                    className="at-new-main-btn"
                    onClick={onNew}
                  >
                    New
                  </button>
                  {/* split caret — extra per Figma */}
                  <button
                    type="button"
                    className="at-new-caret-btn"
                    title="New options"
                    aria-label="New options"
                  >
                    <LIcon name="chevrondown" size={10} />
                    <span className="slds-assistive-text">New options</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Row 2: meta + controls ────────────────────────────────── */}
        <div className="slds-page-header__row">

          {/* slds-page-header__col-meta */}
          <div className="slds-page-header__col-meta">
            <p className="slds-page-header__meta-text">{metaText}</p>
          </div>

          {/* slds-page-header__col-controls */}
          <div className="slds-page-header__col-controls">
            <div className="slds-page-header__controls">

              {/* lightning-input type=search */}
              <div className="slds-page-header__control">
                <div className="slds-form-element">
                  <div className="slds-form-element__control slds-input-has-icon slds-input-has-icon_left">
                    <span className="slds-icon_container slds-input__icon slds-input__icon_left" aria-hidden="true">
                      <LIcon name="search" size={13} className="slds-icon-text-default" />
                    </span>
                    <input
                      type="search"
                      className="slds-input"
                      placeholder="Search this list..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      aria-label="Search automations"
                    />
                  </div>
                </div>
              </div>

              {/* lightning-button-icon variant=border-filled icon=utility:settings */}
              <div className="slds-page-header__control">
                <BtnIcon icon="settings" title="List View Controls" />
              </div>

              {/* lightning-button-icon variant=border-filled icon=utility:table */}
              <div className="slds-page-header__control">
                <BtnIcon icon="table" title="Change view" />
              </div>

              {/* lightning-button-icon variant=border-filled icon=utility:edit */}
              <div className="slds-page-header__control">
                <BtnIcon icon="edit" title="Edit List" />
              </div>

              {/* lightning-button-icon variant=border-filled icon=utility:refresh */}
              <div className="slds-page-header__control">
                <BtnIcon icon="refresh" title="Refresh List" />
              </div>

              {/* lightning-button-group: chart + filterList */}
              <div className="slds-page-header__control">
                <div className="slds-button-group" role="group">
                  <BtnIcon icon="chart" title="Charts" />
                  <BtnIcon icon="filterList" title="Filters" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          lightning-datatable  →  SLDSDataTable
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="at-card__body">
        <SLDSDataTable<Automation>
          keyField="id"
          data={filteredData}
          columns={columns}
          defaultSortDirection="asc"
          sortedBy={sortedBy}
          sortedDirection={sortDir}
          onSort={(field, direction) => {
            setSortedBy(field as keyof Automation);
            setSortDir(direction);
          }}
          onRowAction={(action, row) => {
            if (action === 'view') navigate('details', row.id);
          }}
          ariaLabel="All Automations"
        />
      </div>
    </div>
  );
}
