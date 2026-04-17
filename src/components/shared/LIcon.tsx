/**
 * SLDS sprite icons — same mapping as lightning-icon in the starter kit contacts list.
 */

export function LIcon({
  sprite = 'utility',
  name,
  size = 16,
  className = '',
}: {
  sprite?: 'utility' | 'standard';
  name: string;
  size?: number;
  className?: string;
}) {
  const href = sprite === 'standard'
    ? `/standard-sprite.svg#${name}`
    : `/utility-sprite.svg#${name}`;
  return (
    <svg
      className={`slds-icon slds-icon-text-default ${className}`}
      aria-hidden="true"
      focusable="false"
      style={{ width: size, height: size }}
    >
      <use href={href} />
    </svg>
  );
}

/** lightning-button-icon variant=border-filled */
export function BtnIcon({
  icon,
  title,
  sprite = 'utility',
}: {
  icon: string;
  title: string;
  sprite?: 'utility' | 'standard';
}) {
  return (
    <button
      type="button"
      className="slds-button slds-button_icon slds-button_icon-border-filled"
      title={title}
      aria-label={title}
    >
      <LIcon name={icon} sprite={sprite} size={14} />
      <span className="slds-assistive-text">{title}</span>
    </button>
  );
}
