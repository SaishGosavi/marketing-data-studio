/**
 * Run History — page-header + SLDSDataTable (same primitives as AllAutomationsTable).
 * Rendered inside the shared at-card from DetailsTabs.
 */

import { useMemo, useState } from 'react';
import { RUN_HISTORY, type RunRecord } from '@/data/automations';
import { SLDSDataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { BtnIcon, LIcon } from '@/components/shared/LIcon';

function RunStatusBadge({ status }: { status: RunRecord['status'] }) {
  if (status === 'Success') {
    return (
      <span
        className="at-badge"
        style={{
          background: '#eaf9ee',
          borderColor: '#2e844a',
          color: '#194e2c',
        }}
      >
        <span className="at-badge__dot" style={{ background: '#2e844a' }} />
        Success
      </span>
    );
  }
  return (
    <span
      className="at-badge"
      style={{
        background: '#feefef',
        borderColor: '#ba0517',
        color: '#700612',
      }}
    >
      <span className="at-badge__dot" style={{ background: '#ba0517' }} />
      Failed
    </span>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span
      className="slds-avatar slds-avatar_circle slds-avatar_x-small"
      title={name}
      aria-hidden="true"
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
    >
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

function UserCell({ user }: { user: string }) {
  if (user === 'System') {
    return <span className="rh-system-user">System</span>;
  }
  return (
    <div className="slds-media slds-media_small slds-media_center">
      <div className="slds-media__figure">
        <Avatar name={user} />
      </div>
      <div className="slds-media__body slds-truncate" style={{ color: '#0250d9', fontSize: 13 }}>
        {user}
      </div>
    </div>
  );
}

type RunFilter = 'all' | 'Success' | 'Failed';

export function RunHistoryTab() {
  const [searchTerm, setSearchTerm] = useState('');
  const [runFilter, setRunFilter] = useState<RunFilter>('all');
  const [sortedBy, setSortedBy] = useState<keyof RunRecord>('startTime');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filteredData = useMemo(() => {
    let rows = RUN_HISTORY;
    if (runFilter !== 'all') {
      rows = rows.filter((r) => r.status === runFilter);
    }
    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      rows = rows.filter((r) =>
        r.runId.toLowerCase().includes(t)
        || r.startTime.toLowerCase().includes(t)
        || r.user.toLowerCase().includes(t),
      );
    }
    return [...rows].sort((a, b) => {
      const av = String(a[sortedBy] ?? '').toLowerCase();
      const bv = String(b[sortedBy] ?? '').toLowerCase();
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [runFilter, searchTerm, sortDir, sortedBy]);

  const metaText = `${filteredData.length} item${filteredData.length !== 1 ? 's' : ''} • No Sorts • Updated an hour ago`;

  const columns: DataTableColumn<RunRecord>[] = [
    {
      fieldName: 'runId',
      label: 'Run ID',
      sortable: true,
      render: (row) => (
        <button
          type="button"
          className="slds-button slds-button_base slds-truncate"
          style={{ color: '#0250d9', maxWidth: 220 }}
          title={row.runId}
        >
          {row.runId}
        </button>
      ),
    },
    {
      fieldName: 'startTime',
      label: 'Start Time',
      sortable: true,
    },
    {
      fieldName: 'duration',
      label: 'Duration',
      sortable: true,
    },
    {
      fieldName: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <RunStatusBadge status={row.status} />,
    },
    {
      fieldName: 'records',
      label: 'Records',
      sortable: true,
    },
    {
      fieldName: 'user',
      label: 'User',
      sortable: true,
      render: (row) => <UserCell user={row.user} />,
    },
    {
      fieldName: '_actions' as keyof RunRecord,
      label: '',
      type: 'action',
      rowActions: [
        { name: 'view',   label: 'View'   },
        { name: 'rerun',  label: 'Rerun'  },
        { name: 'delete', label: 'Delete' },
      ],
    },
  ];

  return (
    <>
      <div className="slds-page-header at-page-header details-run-history-header">
        <div className="slds-page-header__row">
          <div className="slds-page-header__col-title">
            <div className="slds-media">
              <div className="slds-media__figure">
                <span
                  className="slds-icon_container slds-icon-standard-process"
                  title="Run History"
                >
                  <LIcon sprite="standard" name="process" size={32} className="slds-icon_small" />
                  <span className="slds-assistive-text">Run History</span>
                </span>
              </div>
              <div className="slds-media__body">
                <div className="slds-page-header__name">
                  <div className="slds-page-header__name-title">
                    <h1>
                      <span className="slds-assistive-text">Run History</span>
                      <span className="slds-page-header__title slds-truncate" title="Run History">
                        Run History
                      </span>
                    </h1>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="slds-page-header__row">
          <div className="slds-page-header__col-meta">
            <p className="slds-page-header__meta-text">{metaText}</p>
          </div>
          <div className="slds-page-header__col-controls">
            <div className="slds-page-header__controls">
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
                      aria-label="Search run history"
                    />
                  </div>
                </div>
              </div>

              <div className="slds-page-header__control run-history-filter-control">
                <span className="run-history-filter-label slds-text-body_small">Show:</span>
                <div className="slds-form-element">
                  <div className="slds-select_container">
                    <select
                      className="slds-select"
                      aria-label="Filter runs"
                      value={runFilter}
                      onChange={(e) => setRunFilter(e.target.value as RunFilter)}
                    >
                      <option value="all">All Runs</option>
                      <option value="Success">Successful</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="slds-page-header__control">
                <BtnIcon icon="settings" title="List View Controls" />
              </div>
              <div className="slds-page-header__control">
                <BtnIcon icon="table" title="Change view" />
              </div>
              <div className="slds-page-header__control">
                <BtnIcon icon="refresh" title="Refresh List" />
              </div>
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

      <div className="at-card__body details-run-history-table-body">
        <SLDSDataTable<RunRecord>
          keyField="id"
          data={filteredData}
          columns={columns}
          defaultSortDirection="desc"
          sortedBy={String(sortedBy)}
          sortedDirection={sortDir}
          onSort={(field, direction) => {
            setSortedBy(field as keyof RunRecord);
            setSortDir(direction);
          }}
          ariaLabel="Run History"
        />
      </div>
    </>
  );
}
