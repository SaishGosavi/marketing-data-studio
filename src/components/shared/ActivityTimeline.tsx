/**
 * SLDS Activity Timeline blueprint (Figma-aligned)
 * https://v1.lightningdesignsystem.com/components/activity-timeline/
 */

import type { ReactNode } from 'react';

export type TimelineIconType = 'task' | 'approve' | 'note' | 'users' | 'recall' | 'update';

export interface TimelineActivity {
  id: number | string;
  icon: TimelineIconType;
  color: string;
  bold?: string;
  text?: string;
  meta: string;
  byLink?: string;
}

const ICON_PATHS: Record<TimelineIconType, ReactNode> = {
  task: (
    <path
      d="M4 8l3 3 5-5"
      stroke="white"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  approve: (
    <>
      <circle cx="8" cy="8" r="5.5" stroke="white" strokeWidth="1.4" fill="none" />
      <path d="M5.5 8l2 2 3-3" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  note: (
    <path
      d="M5 3h6l2 2v8H5V3zm2 5h4M7 9h4M7 11h2"
      stroke="white"
      strokeWidth="1.4"
      strokeLinecap="round"
      fill="none"
    />
  ),
  users: (
    <>
      <circle cx="7" cy="6" r="2" stroke="white" strokeWidth="1.4" fill="none" />
      <path d="M3 13c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5" stroke="white" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <circle cx="11.5" cy="5.5" r="1.5" stroke="white" strokeWidth="1.2" fill="none" />
      <path d="M13.5 12c0-1.4 1-2.5 2.5-2.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </>
  ),
  recall: (
    <path
      d="M10 4l2 2-2 2M3 9c0-2.8 2.2-5 5-5h4"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  update: (
    <path
      d="M12 8a4 4 0 1 1-1.2-2.8M12 5v3h-3"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
};

function TimelineRow({ item, isLast }: { item: TimelineActivity; isLast: boolean }) {
  return (
    <li className="ra-item">
      <div className="ra-item__icon-col">
        {!isLast && <div className="ra-item__connector" aria-hidden="true" />}
        <div
          className="ra-item__icon"
          style={{ backgroundColor: item.color }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
            {ICON_PATHS[item.icon]}
          </svg>
        </div>
      </div>
      <div className="ra-item__content">
        <p className="ra-item__text">
          {item.bold && (
            <a href="#" className="ra-item__link" onClick={(e) => e.preventDefault()}>{item.bold}</a>
          )}
          {item.text && <span className="ra-item__body">{item.text}</span>}
          <span className="ra-item__meta">
            {item.meta}
            {item.byLink && (
              <a href="#" className="ra-item__by-link" onClick={(e) => e.preventDefault()}>{item.byLink}</a>
            )}
          </span>
        </p>
      </div>
    </li>
  );
}

export function ActivityTimeline({
  title = 'Recent Activity',
  hideTitle = false,
  items,
  className = '',
  listClassName = '',
}: {
  title?: string;
  hideTitle?: boolean;
  items: TimelineActivity[];
  className?: string;
  listClassName?: string;
}) {
  return (
    <div className={className}>
      {!hideTitle && <h2 className="ra-card__title">{title}</h2>}
      <ul className={`ra-timeline ${listClassName}`.trim()} aria-label={title}>
        {items.map((item, idx) => (
          <TimelineRow
            key={item.id}
            item={item}
            isLast={idx === items.length - 1}
          />
        ))}
      </ul>
    </div>
  );
}
