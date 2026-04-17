import { useState } from 'react';
import { DetailsTab } from './DetailsTab';
import { RunHistoryTab } from './RunHistoryTab';

type Tab = 'details' | 'run-history';

export function DetailsTabs() {
  const [activeTab, setActiveTab] = useState<Tab>('details');

  return (
    <div className="details-tabs">
      <div className="at-card details-tabs-stack slds-tabs_default">
        <ul className="slds-tabs_default__nav details-tabs-stack__nav" role="tablist">
          {(['details', 'run-history'] as Tab[]).map((tab) => {
            const label = tab === 'details' ? 'Details' : 'Run History';
            return (
              <li
                key={tab}
                className={`slds-tabs_default__item${activeTab === tab ? ' slds-is-active' : ''}`}
                role="presentation"
              >
                <button
                  type="button"
                  className="slds-tabs_default__link"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                >
                  {label}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="slds-tabs_default__content slds-show details-tabs-stack__panel">
          {activeTab === 'details' && (
            <div className="details-tab-panel">
              <DetailsTab />
            </div>
          )}
          {activeTab === 'run-history' && <RunHistoryTab />}
        </div>
      </div>
    </div>
  );
}
