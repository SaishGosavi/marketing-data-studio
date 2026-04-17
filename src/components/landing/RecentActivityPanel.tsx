/**
 * RecentActivityPanel
 *
 * Figma node: "Col / 7" (118:56231)
 * Pattern: SLDS Activity Timeline blueprint
 *   https://v1.lightningdesignsystem.com/components/activity-timeline/
 */

import { ActivityTimeline, type TimelineActivity } from '@/components/shared/ActivityTimeline';

const ACTIVITIES: TimelineActivity[] = [
  { id: 1,  icon: 'task',    color: '#3ba755', bold: 'Back-in-Stock',          text: ' Daily Customer Import ',  meta: 'Completed • 2 minutes ago • By System' },
  { id: 2,  icon: 'task',    color: '#3ba755', bold: 'Back-in-Stock',          text: ' Daily Customer Import ',  meta: 'Completed • 2 minutes ago • By System' },
  { id: 3,  icon: 'task',    color: '#3ba755', bold: 'Weekly VIP Customer Scoring', text: ' Daily... ', meta: 'Completed • 2 minutes ago • By System' },
  { id: 4,  icon: 'note',    color: '#ff5d2d', text: 'New Note added',         meta: '2 minutes ago • ', byLink: 'Jake Ray' },
  { id: 5,  icon: 'users',   color: '#107cad', bold: '100 Users',              text: ' Record Updated',          meta: '2 minutes ago • By System' },
  { id: 6,  icon: 'recall',  color: '#084968', bold: '5 Automations',          text: ' were recalled',           meta: '2 minutes ago • By System' },
  { id: 7,  icon: 'users',   color: '#107cad', bold: '100 Users',              text: ' Record Updated',          meta: '2 minutes ago • By System' },
  { id: 8,  icon: 'approve', color: '#3ba755', bold: 'Profile Refresh',        text: ' Approved',                meta: '2 minutes ago • By ', byLink: 'Patrick Nia' },
  { id: 9,  icon: 'recall',  color: '#084968', bold: '5 Automations',          text: ' were recalled',           meta: '2 minutes ago • By System' },
  { id: 10, icon: 'approve', color: '#3ba755', bold: 'Profile Refresh',        text: ' Approved',                meta: '2 minutes ago • By ', byLink: 'Patrick Nia' },
  { id: 11, icon: 'task',    color: '#3ba755', bold: 'Back-in-Stock',          text: ' Daily Customer Import ',  meta: 'Completed • 2 minutes ago • By System' },
];

export function RecentActivityPanel() {
  return (
    <div className="ra-card">
      <ActivityTimeline title="Recent Activity" items={ACTIVITIES} />
    </div>
  );
}
