import { useReducer, useRef, useCallback, useEffect } from 'react';
import type { RunQueueItem, RunItemState, RunStatusMap, RunPhase } from '@/types/run';

// ─── Simulation helpers ───────────────────────────────────────────────────────

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// For demo: every 5th non-source activity fails
function shouldFail(item: RunQueueItem, globalIndex: number): boolean {
  if (item.columnTitle === 'Starting Source') return false;
  return globalIndex % 5 === 4;
}

// Group a flat queue by columnId, preserving column order
function groupByColumn(items: RunQueueItem[]): RunQueueItem[][] {
  const groups: RunQueueItem[][] = [];
  let currentColId: string | null = null;
  let current: RunQueueItem[] = [];

  for (const item of items) {
    if (item.columnId !== currentColId) {
      if (current.length > 0) groups.push(current);
      current = [item];
      currentColId = item.columnId;
    } else {
      current.push(item);
    }
  }
  if (current.length > 0) groups.push(current);
  return groups;
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

interface RunState {
  phase: RunPhase;
  statusMap: RunStatusMap;
  // Multiple activities can run simultaneously (parallel within a column)
  runningActivityIds: string[];
}

type RunAction =
  | { type: 'START'; activityIds: string[] }
  | { type: 'SET_RUNNING'; activityId: string }
  | { type: 'SET_COMPLETED'; activityId: string }
  | { type: 'SET_ERROR'; activityId: string; message: string }
  | { type: 'DONE' }
  | { type: 'RESET'; activityIds: string[] };

function buildPendingMap(activityIds: string[]): RunStatusMap {
  const map: RunStatusMap = {};
  activityIds.forEach((id) => { map[id] = { status: 'pending' }; });
  return map;
}

function reducer(state: RunState, action: RunAction): RunState {
  switch (action.type) {
    case 'START':
      return {
        phase: 'running',
        statusMap: buildPendingMap(action.activityIds),
        runningActivityIds: [],
      };
    case 'SET_RUNNING':
      return {
        ...state,
        runningActivityIds: [...state.runningActivityIds, action.activityId],
        statusMap: {
          ...state.statusMap,
          [action.activityId]: { status: 'running', startedAt: Date.now() },
        },
      };
    case 'SET_COMPLETED':
      return {
        ...state,
        runningActivityIds: state.runningActivityIds.filter((id) => id !== action.activityId),
        statusMap: {
          ...state.statusMap,
          [action.activityId]: {
            ...(state.statusMap[action.activityId] ?? {}),
            status: 'completed',
            completedAt: Date.now(),
          } satisfies RunItemState,
        },
      };
    case 'SET_ERROR':
      return {
        ...state,
        runningActivityIds: state.runningActivityIds.filter((id) => id !== action.activityId),
        statusMap: {
          ...state.statusMap,
          [action.activityId]: {
            ...(state.statusMap[action.activityId] ?? {}),
            status: 'error',
            errorMessage: action.message,
            completedAt: Date.now(),
          } satisfies RunItemState,
        },
      };
    case 'DONE':
      return { ...state, phase: 'done', runningActivityIds: [] };
    case 'RESET':
      return {
        phase: 'idle',
        statusMap: buildPendingMap(action.activityIds),
        runningActivityIds: [],
      };
    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useRunExecution(queue: RunQueueItem[]) {
  const activityIds = queue.map((i) => i.activityId);

  const [state, dispatch] = useReducer(reducer, {
    phase: 'idle',
    statusMap: buildPendingMap(activityIds),
    runningActivityIds: [],
  });

  // Run-counter: incrementing cancels any in-flight loop
  const runCountRef = useRef(0);

  const startLoop = useCallback(async (items: RunQueueItem[]) => {
    const runId = ++runCountRef.current;

    dispatch({ type: 'START', activityIds: items.map((i) => i.activityId) });

    // Group items by column — each group runs in parallel; groups run sequentially
    const groups = groupByColumn(items);

    // Track global index for the deterministic failure stub
    let globalIdx = 0;

    for (const group of groups) {
      if (runCountRef.current !== runId) return;

      // Mark every item in the group as running simultaneously
      group.forEach((item) => {
        dispatch({ type: 'SET_RUNNING', activityId: item.activityId });
      });

      // Capture globalIdx per item before the async calls start
      const indexedGroup = group.map((item) => {
        const idx = globalIdx++;
        return { item, idx };
      });

      // Run all items in the group concurrently
      await Promise.all(
        indexedGroup.map(async ({ item, idx }) => {
          // Slightly staggered random durations so cards don't all finish at once
          const workMs = 800 + Math.floor(Math.random() * 900);
          await delay(workMs);

          if (runCountRef.current !== runId) return;

          if (shouldFail(item, idx)) {
            dispatch({
              type: 'SET_ERROR',
              activityId: item.activityId,
              message: `Failed to execute ${item.label}. Check activity configuration and retry.`,
            });
          } else {
            dispatch({ type: 'SET_COMPLETED', activityId: item.activityId });
          }
        })
      );

      if (runCountRef.current !== runId) return;
    }

    if (runCountRef.current === runId) {
      dispatch({ type: 'DONE' });
    }
  }, []);

  const run = useCallback(() => {
    if (queue.length === 0) return;
    startLoop(queue);
  }, [queue, startLoop]);

  const runAgain = useCallback(() => {
    runCountRef.current += 1;
    dispatch({ type: 'RESET', activityIds: queue.map((i) => i.activityId) });
    setTimeout(() => startLoop(queue), 50);
  }, [queue, startLoop]);

  // Auto-start on first mount
  const startedRef = useRef(false);
  useEffect(() => {
    if (!startedRef.current && queue.length > 0) {
      startedRef.current = true;
      startLoop(queue);
    }
  }, [queue, startLoop]);

  const completedCount = Object.values(state.statusMap).filter(
    (s) => s.status === 'completed'
  ).length;
  const errorCount = Object.values(state.statusMap).filter(
    (s) => s.status === 'error'
  ).length;

  return {
    phase: state.phase,
    statusMap: state.statusMap,
    runningActivityIds: state.runningActivityIds,
    completedCount,
    errorCount,
    run,
    runAgain,
  };
}
