import { useMemo } from 'react';
import { useBuilderStore } from '@/state/builderStore';
import { buildRunQueue } from '@/lib/runQueue';
import { useRunExecution } from '@/hooks/useRunExecution';
import { RunHeader } from './RunHeader';
import { RunActivityPanel } from './RunActivityPanel';
import { RunStepCanvas } from './RunStepCanvas';

export function RunPage() {
  const columns = useBuilderStore((s) => s.columns);
  const columnActivities = useBuilderStore((s) => s.columnActivities);

  // Run experience shows step columns only — source column is excluded.
  const stepColumns = useMemo(
    () => columns.filter((c) => c.type === 'step'),
    [columns]
  );

  const queue = useMemo(
    () => buildRunQueue(columns, columnActivities),
    // Snapshot once on mount — builder edits during a run don't affect execution
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const { phase, statusMap, runningActivityIds, completedCount, errorCount, runAgain } =
    useRunExecution(queue);

  return (
    <div className="builder-page">
      <RunHeader
        phase={phase}
        statusMap={statusMap}
        queue={queue}
        completedCount={completedCount}
        errorCount={errorCount}
        onRunAgain={runAgain}
      />

      <div className="builder-body">
        <RunActivityPanel
          queue={queue}
          statusMap={statusMap}
          runningActivityIds={runningActivityIds}
        />

        <RunStepCanvas
          columns={stepColumns}
          columnActivities={columnActivities}
          statusMap={statusMap}
          runningActivityIds={runningActivityIds}
        />
      </div>
    </div>
  );
}
