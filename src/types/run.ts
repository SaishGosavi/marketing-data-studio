import type { ActivityKind } from './builder';

export type RunItemStatus = 'pending' | 'running' | 'completed' | 'error';

export interface RunQueueItem {
  id: string;
  activityId: string;
  columnId: string;
  kind: ActivityKind;
  displayLabel: string;  // e.g. "S.1" or "1.2"
  columnTitle: string;   // e.g. "Starting Source" or "Step 1"
  label: string;         // e.g. "Run Data Stream"
  iconColor: string;
  cardTint: string;
}

export interface RunItemState {
  status: RunItemStatus;
  errorMessage?: string;
  startedAt?: number;
  completedAt?: number;
}

export type RunStatusMap = Record<string, RunItemState>; // keyed by activityId

export type RunPhase = 'idle' | 'running' | 'done';
