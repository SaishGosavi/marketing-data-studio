import type { ActivityKind, SourceActivityKind, StepActivityKind } from '@/types/builder';

// ─── Hard limits ─────────────────────────────────────────────────────────────
export const MAX_STEP_COLUMNS = 10;
export const MAX_ACTIVITIES_PER_COLUMN = 10;

// ─── Fixed IDs ────────────────────────────────────────────────────────────────
export const SOURCE_COLUMN_ID = 'col-source';

// ─── Dimensions ───────────────────────────────────────────────────────────────
export const COLUMN_WIDTH = 245;

// ─── Activity kind categorisation ─────────────────────────────────────────────
export const SOURCE_ACTIVITY_KINDS: SourceActivityKind[] = [
  'trigger',
  'schedule',
  'file_drop',
];

export const STEP_ACTIVITY_KINDS: StepActivityKind[] = [
  'run_data_stream',
  'run_data_transform',
  'refresh_segment',
  'trigger_activation',
  'run_identity_resolution',
  'refresh_data_graph',
  'run_calculated_insights',
];

// ─── Activity visual metadata ─────────────────────────────────────────────────
export interface ActivityMeta {
  label: string;
  iconName: string;
  /** Solid color for the icon chip */
  iconColor: string;
  /** Very light tint for the card background */
  cardTint: string;
  category: 'source' | 'data' | 'segment' | 'activation' | 'identity' | 'insights';
}

export const ACTIVITY_META: Record<ActivityKind, ActivityMeta> = {
  // ── Starting Sources ──────────────────────────────────────────────────────
  trigger: {
    label: 'Trigger',
    iconName: 'zap',
    iconColor: '#3DB91E',
    cardTint: '#edf9e4',   // SLDS palette-green-95
    category: 'source',
  },
  schedule: {
    label: 'Schedule',
    iconName: 'clock',
    iconColor: '#3DB91E',
    cardTint: '#edf9e4',   // SLDS palette-green-95
    category: 'source',
  },
  file_drop: {
    label: 'File Drop',
    iconName: 'folder-up',
    iconColor: '#3DB91E',
    cardTint: '#edf9e4',   // SLDS palette-green-95
    category: 'source',
  },
  // ── Step Activities ───────────────────────────────────────────────────────
  run_data_stream: {
    label: 'Run Data Stream',
    iconName: 'activity',
    iconColor: '#00A693',
    cardTint: '#def9f3',   // SLDS success-base-95
    category: 'data',
  },
  run_data_transform: {
    label: 'Run Data Transform',
    iconName: 'shuffle',
    iconColor: '#1B2A8A',
    cardTint: '#edf4ff',   // SLDS brand-base-95
    category: 'data',
  },
  refresh_segment: {
    label: 'Refresh Segment',
    iconName: 'refresh-cw',
    iconColor: '#E07B3F',
    cardTint: '#fef1ed',   // SLDS palette-hot-orange-95
    category: 'segment',
  },
  trigger_activation: {
    label: 'Trigger an Activation',
    iconName: 'sparkles',
    iconColor: '#9B30D9',
    cardTint: '#f3ebff',   // SLDS palette-violet-95
    category: 'activation',
  },
  run_identity_resolution: {
    label: 'Run Identity Resolution',
    iconName: 'fingerprint',
    iconColor: '#E83E7B',
    cardTint: '#ffebf1',   // SLDS palette-pink-95
    category: 'identity',
  },
  refresh_data_graph: {
    label: 'Refresh Data Graph',
    iconName: 'bar-chart-3',
    iconColor: '#E07B3F',
    cardTint: '#fef1ed',   // SLDS palette-hot-orange-95
    category: 'data',
  },
  run_calculated_insights: {
    label: 'Run Calculated Insights',
    iconName: 'lightbulb',
    iconColor: '#8040C0',
    cardTint: '#f0e8ff',   // SLDS palette-purple-95
    category: 'insights',
  },
};

// ─── Configuration options per activity kind (7–8 each) ──────────────────────
export interface ActivityOption {
  id: string;
  label: string;
}

export const ACTIVITY_OPTIONS: Record<ActivityKind, ActivityOption[]> = {
  trigger: [
    { id: 'api-trigger', label: 'API Event Trigger' },
    { id: 'email-reply', label: 'Email Reply Event' },
    { id: 'form-submit', label: 'Form Submission' },
    { id: 'web-action', label: 'Web Action' },
    { id: 'push-opt-in', label: 'Push Notification Opt-In' },
    { id: 'sms-opt-in', label: 'SMS Opt-In' },
    { id: 'data-change', label: 'Data Extension Change' },
  ],
  schedule: [
    { id: 'run-once', label: 'Run Once' },
    { id: 'hourly', label: 'Hourly' },
    { id: 'daily', label: 'Daily' },
    { id: 'weekly', label: 'Weekly' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'quarterly', label: 'Quarterly' },
    { id: 'custom-cron', label: 'Custom (CRON Expression)' },
  ],
  file_drop: [
    { id: 'sftp-inbox', label: 'SFTP Inbox' },
    { id: 'ftp-inbox', label: 'FTP Inbox' },
    { id: 's3-bucket', label: 'Amazon S3 Bucket' },
    { id: 'azure-blob', label: 'Azure Blob Storage' },
    { id: 'gcs-bucket', label: 'Google Cloud Storage' },
    { id: 'enhanced-ftp', label: 'Enhanced FTP' },
    { id: 'local-upload', label: 'Local File Upload' },
  ],
  run_data_stream: [
    { id: 'snowflake-stream', label: 'Snowflake data streams' },
    { id: 'kinesis', label: 'Amazon Kinesis' },
    { id: 'pubsub', label: 'Google Pub/Sub' },
    { id: 'event-hubs', label: 'Azure Event Hubs' },
    { id: 'kafka', label: 'Kafka Stream' },
    { id: 'redshift-stream', label: 'Redshift Streaming' },
    { id: 'bigquery-storage', label: 'BigQuery Storage' },
    { id: 'databricks-stream', label: 'Databricks Delta Stream' },
  ],
  run_data_transform: [
    { id: 'data-source', label: 'Data Source' },
    { id: 'sql-transform', label: 'SQL Transform' },
    { id: 'python-transform', label: 'Python Transform' },
    { id: 'dbt-transform', label: 'dbt Transform' },
    { id: 'spark-transform', label: 'Spark Transform' },
    { id: 'dataflow', label: 'Dataflow Transform' },
    { id: 'beam-pipeline', label: 'Beam Pipeline' },
    { id: 'custom-script', label: 'Custom Script' },
  ],
  refresh_segment: [
    { id: 'segment-type', label: 'Segment Type' },
    { id: 'behavioral', label: 'Behavioral Segment' },
    { id: 'demographic', label: 'Demographic Segment' },
    { id: 'purchase', label: 'Purchase Segment' },
    { id: 'engagement', label: 'Engagement Segment' },
    { id: 'propensity', label: 'Propensity Segment' },
    { id: 'custom-segment', label: 'Custom Segment' },
  ],
  trigger_activation: [
    { id: 'email-activation', label: 'Email Activation' },
    { id: 'sms-activation', label: 'SMS Activation' },
    { id: 'push-activation', label: 'Push Notification' },
    { id: 'ad-audience', label: 'Ad Audience Activation' },
    { id: 'social-activation', label: 'Social Activation' },
    { id: 'direct-mail', label: 'Direct Mail Activation' },
    { id: 'crm-activation', label: 'CRM Activation' },
  ],
  run_identity_resolution: [
    { id: 'full-graph', label: 'Full Graph Resolution' },
    { id: 'probabilistic', label: 'Probabilistic Match' },
    { id: 'deterministic', label: 'Deterministic Match' },
    { id: 'device-graph', label: 'Device Graph' },
    { id: 'household-graph', label: 'Household Graph' },
    { id: 'cross-channel', label: 'Cross-Channel Resolution' },
    { id: 'real-time', label: 'Real-time Resolution' },
  ],
  refresh_data_graph: [
    { id: 'customer-360', label: 'Customer 360 Graph' },
    { id: 'product-graph', label: 'Product Graph' },
    { id: 'event-graph', label: 'Event Graph' },
    { id: 'relationship-graph', label: 'Relationship Graph' },
    { id: 'location-graph', label: 'Location Graph' },
    { id: 'behavioral-graph', label: 'Behavioral Graph' },
    { id: 'social-graph', label: 'Social Graph' },
  ],
  run_calculated_insights: [
    { id: 'clv', label: 'Customer Lifetime Value' },
    { id: 'churn-prediction', label: 'Churn Prediction' },
    { id: 'next-best-offer', label: 'Next Best Offer' },
    { id: 'sentiment-score', label: 'Sentiment Score' },
    { id: 'engagement-score', label: 'Engagement Score' },
    { id: 'revenue-prediction', label: 'Revenue Prediction' },
    { id: 'product-affinity', label: 'Product Affinity' },
  ],
};

// ─── Validation helpers ───────────────────────────────────────────────────────
export function isSourceKind(kind: ActivityKind): kind is SourceActivityKind {
  return (SOURCE_ACTIVITY_KINDS as ActivityKind[]).includes(kind);
}
