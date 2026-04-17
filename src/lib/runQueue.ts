import { SOURCE_COLUMN_ID, ACTIVITY_META } from '@/constants/builder';
import type { Column, Activity } from '@/types/builder';
import type { RunQueueItem } from '@/types/run';

type ColumnActivities = Record<string, Activity[]>;

export function buildRunQueue(
  columns: Column[],
  columnActivities: ColumnActivities
): RunQueueItem[] {
  const queue: RunQueueItem[] = [];

  // Source column first
  const sourceActivities = columnActivities[SOURCE_COLUMN_ID] ?? [];
  sourceActivities.forEach((activity, idx) => {
    const meta = ACTIVITY_META[activity.kind];
    queue.push({
      id: `run-${activity.id}`,
      activityId: activity.id,
      columnId: SOURCE_COLUMN_ID,
      kind: activity.kind,
      displayLabel: `S.${idx + 1}`,
      columnTitle: 'Starting Source',
      label: meta.label,
      iconColor: meta.iconColor,
      cardTint: meta.cardTint,
    });
  });

  // Step columns in order
  const stepColumns = columns.filter((c) => c.type === 'step');
  stepColumns.forEach((col) => {
    const activities = columnActivities[col.id] ?? [];
    const stepNum = col.stepNumber ?? 0;
    activities.forEach((activity, idx) => {
      const meta = ACTIVITY_META[activity.kind];
      queue.push({
        id: `run-${activity.id}`,
        activityId: activity.id,
        columnId: col.id,
        kind: activity.kind,
        displayLabel: `${stepNum}.${idx + 1}`,
        columnTitle: `Step ${stepNum}`,
        label: meta.label,
        iconColor: meta.iconColor,
        cardTint: meta.cardTint,
      });
    });
  });

  return queue;
}
