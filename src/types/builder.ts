// ─── Activity Kinds ───────────────────────────────────────────────────────────

export type SourceActivityKind = 'trigger' | 'schedule' | 'file_drop';

export type StepActivityKind =
  | 'run_data_stream'
  | 'run_data_transform'
  | 'refresh_segment'
  | 'trigger_activation'
  | 'run_identity_resolution'
  | 'refresh_data_graph'
  | 'run_calculated_insights';

export type ActivityKind = SourceActivityKind | StepActivityKind;

// ─── Domain Model ────────────────────────────────────────────────────────────

export type ColumnType = 'source' | 'step';

export interface Column {
  id: string;
  type: ColumnType;
  stepNumber?: number; // 1-based, only on step columns
}

export interface ScheduleSourceConfig {
  startDate: string | null;
  startTime: string | null;
  timezone: string | null;
  frequency: string | null;
}

export interface TriggerSourceConfig {
  eventType: string | null;
  keepActive: boolean;
}

export interface FileDropSourceConfig {
  location: string | null;
  keepActive: boolean;
}

export interface ActivityConfig {
  selectedOptionId: string | null;
  scheduleConfig?: ScheduleSourceConfig;
  triggerConfig?: TriggerSourceConfig;
  fileDropConfig?: FileDropSourceConfig;
  saved?: boolean;
}

export interface Activity {
  id: string;
  columnId: string;
  kind: ActivityKind;
  config: ActivityConfig;
  collapsed: boolean;
  justAdded: boolean;
  /** User-defined display name; falls back to ActivityMeta.label when absent */
  customName?: string;
}

// ─── DnD Drag Data Shapes ─────────────────────────────────────────────────────

export interface PaletteItemDragData {
  type: 'palette-item';
  kind: ActivityKind;
}

export interface ActivityDragData {
  type: 'activity';
  activityId: string;
  columnId: string;
  kind: ActivityKind;
}

export type AnyDragData = PaletteItemDragData | ActivityDragData;

// ─── UI Helpers ───────────────────────────────────────────────────────────────

export interface Toast {
  id: string;
  variant: 'error' | 'warning' | 'info';
  message: string;
}
