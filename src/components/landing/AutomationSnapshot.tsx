/**
 * AutomationSnapshot
 *
 * Figma node: "Card" (118:56183)
 * Pattern: lightning-card equivalent using slds-card + custom section header
 *
 * Three Metric tiles inside the card body:
 *   Active Automations  → 64, +12% (green)
 *   Paused Automations  → 13, +2%  (red — warning)
 *   Errored Automations → 4,  -12% (green — decrease is good)
 *
 * Design tokens (from Figma):
 *   Card bg + header bg:  white  (#ffffff)
 *   Card border-radius:   20px   (--slds-g-radius-border-4)
 *   Header title:         20px   #03234d  (--slds-g-color-on-surface-3)
 *   Metric tile border:   1px solid #c9c9c9
 *   Metric tile radius:   8px    (--radius-border/2)
 *   Tile label:           16px   semibold  #2e2e2e
 *   Tile number:          32px   regular   #181818
 *   Tile delta positive:  #056764 (success teal)
 *   Tile delta negative:  #8a033e (error red)
 *   Tile meta:            #5c5c5c
 */

interface Metric {
  label: string;
  value: number;
  delta: string;      // e.g. "+12%"
  deltaType: 'up' | 'down';   // 'up' = green, 'down' = red
}

const METRICS: Metric[] = [
  { label: 'Active Automations',  value: 64, delta: '+12%', deltaType: 'up'   },
  { label: 'Paused Automations',  value: 13, delta: '+2%',  deltaType: 'down' },
  { label: 'Errored Automations', value: 4,  delta: '-12%', deltaType: 'up'   },
];

function MetricTile({ label, value, delta, deltaType }: Metric) {
  return (
    <div className="snapshot-metric">
      {/* Header: label */}
      <div className="snapshot-metric__label">{label}</div>

      {/* Big number */}
      <div className="snapshot-metric__value">{value}</div>

      {/* Delta row */}
      <div className="snapshot-metric__delta-row">
        <span
          className="snapshot-metric__delta"
          style={{ color: deltaType === 'up' ? '#056764' : '#8a033e' }}
        >
          {delta}
        </span>
        <span className="snapshot-metric__delta-meta">period vs period</span>
      </div>
    </div>
  );
}

export function AutomationSnapshot() {
  return (
    <div className="snapshot-card">

      {/* ── Section header (ALT Card header) ───────────────── */}
      <div className="snapshot-card__header">
        <span className="snapshot-card__title">Automation Snapshot</span>
        {/* chevron-down icon */}
        <svg
          className="snapshot-card__chevron"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <use href="/utility-sprite.svg#chevrondown" />
        </svg>
      </div>

      {/* ── Card body: 3 metric tiles ───────────────────────── */}
      <div className="snapshot-card__body">
        {METRICS.map((m) => (
          <MetricTile key={m.label} {...m} />
        ))}
      </div>
    </div>
  );
}
