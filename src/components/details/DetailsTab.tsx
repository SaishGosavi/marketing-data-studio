import { useState } from 'react';
import { AUTOMATION_DETAIL } from '@/data/automations';
import { LIcon } from '@/components/shared/LIcon';

interface FieldProps {
  label: string;
  value: React.ReactNode;
}

function ReadonlyField({ label, value }: FieldProps) {
  return (
    <div className="detail-field">
      <div className="detail-field__label">{label}</div>
      <div className="detail-field__value-row">
        <span className="detail-field__value">{value}</span>
        <button type="button" className="detail-field__edit" aria-label={`Edit ${label}`}>
          <LIcon name="edit" size={12} />
        </button>
      </div>
    </div>
  );
}

function AvatarUser({ name }: { name: string }) {
  const parts = name.trim().split(' ');
  const initials = parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
  return (
    <span className="detail-field__user">
      <span className="auto-avatar auto-avatar--small" aria-hidden="true">{initials}</span>
      <span className="detail-field__user-name">{name}</span>
    </span>
  );
}

function CollapsibleSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="detail-section">
      <button
        type="button"
        className="detail-section__header"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <LIcon
          name={open ? 'chevrondown' : 'chevronright'}
          size={14}
          className="detail-section__chevron"
        />
        <span className="detail-section__title">{title}</span>
      </button>
      {open && <div className="detail-section__body">{children}</div>}
    </div>
  );
}

export function DetailsTab() {
  const d = AUTOMATION_DETAIL;

  return (
    <div className="details-tab">
      {/* Basic Details */}
      <CollapsibleSection title="Basic Details">
        <div className="detail-field-grid">
          <ReadonlyField label="Name" value={d.name} />
          <ReadonlyField label="Created On" value={d.createdDate} />
          <ReadonlyField label="Type" value={d.type} />
          <ReadonlyField label="Last Modified By" value={<AvatarUser name={d.lastModifiedBy} />} />
          <ReadonlyField label="Last Modified Date" value={d.lastModifiedDate} />
          <ReadonlyField label="Last Modified On" value={d.lastModifiedOn} />
          <ReadonlyField label="Created By" value={<AvatarUser name={d.createdBy} />} />
          <ReadonlyField label="Description" value={d.description} />
        </div>
      </CollapsibleSection>

      {/* Trigger and Run Details */}
      <CollapsibleSection title="Trigger and Run Details">
        <div className="detail-field-grid">
          <ReadonlyField label="Trigger" value={d.trigger} />
          <ReadonlyField label="Last Failure" value={d.lastFailure} />
          <ReadonlyField label="Last Run" value={d.lastRun} />
          <ReadonlyField label="Created On" value={d.createdOn} />
          <ReadonlyField label="Next Run" value={d.nextRun} />
          <ReadonlyField label="Overall success" value={d.overallSuccess} />
        </div>
      </CollapsibleSection>

      {/* More Details — collapsed */}
      <CollapsibleSection title="More Details" defaultOpen={false}>
        <div className="detail-field-grid">
          <ReadonlyField label="Record Processed" value={d.recordProcessed} />
          <ReadonlyField label="Workflow Steps" value={d.workflowSteps} />
        </div>
      </CollapsibleSection>
    </div>
  );
}

