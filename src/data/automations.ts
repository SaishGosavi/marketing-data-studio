// ─── Types ────────────────────────────────────────────────────────────────────

export type AutomationStatus = 'Active' | 'Paused' | 'Errored' | 'Draft';

export interface Automation {
  id: string;
  name: string;
  createdBy: string;
  createdByAvatar?: string;
  trigger: string;
  status: AutomationStatus;
  lastRun: string;
}

export interface ActivityItem {
  id: string;
  iconBg: string;
  iconText: string;
  boldText: string;
  description: string;
  time: string;
  byUser?: string; // undefined → "By System"
}

export interface RunRecord {
  id: string;
  runId: string;
  startTime: string;
  duration: string;
  status: 'Success' | 'Failed';
  records: string;
  user: string; // "System" or a user name
  userAvatar?: string;
}

export interface AutomationDetail {
  id: string;
  name: string;
  type: string;
  lastModifiedDate: string;
  createdBy: string;
  createdByAvatar?: string;
  createdDate: string;
  lastModifiedBy: string;
  lastModifiedByAvatar?: string;
  lastModifiedOn: string;
  description: string;
  trigger: string;
  lastRun: string;
  nextRun: string;
  lastFailure: string;
  createdOn: string;
  overallSuccess: string;
  recordProcessed: string;
  workflowSteps: string;
  lastEdited: string;
  aiSummary: string;
  healthCompleted: number;
  healthFailed: number;
  healthAvgRunTime: string;
  healthSuccessRate: number;
}

// ─── Mock Automations ──────────────────────────────────────────────────────────

export const AUTOMATIONS: Automation[] = [
  {
    id: 'auto-1',
    name: 'Daily Customer Profile Refresh',
    createdBy: 'Mia Chen',
    trigger: 'Schedule: Daily 6:00 AM',
    status: 'Active',
    lastRun: 'Today, 6:02 AM',
  },
  {
    id: 'auto-2',
    name: 'Back-in-Stock Real-Time Al...',
    createdBy: 'Hao Lee',
    trigger: 'Data Change',
    status: 'Active',
    lastRun: 'Today, 11:45 AM',
  },
  {
    id: 'auto-3',
    name: 'Weekly VIP Customer Scoring...',
    createdBy: 'Hao Lee',
    trigger: 'Data Change',
    status: 'Active',
    lastRun: 'Today, 10:30 AM',
  },
  {
    id: 'auto-4',
    name: 'Order Processing Pipeline',
    createdBy: 'Geeta Joshi',
    trigger: 'Schedule: Weekly, Monday',
    status: 'Active',
    lastRun: 'Jan 22, 8:00 AM',
  },
  {
    id: 'auto-5',
    name: 'Monthly Campaign Refresh',
    createdBy: 'Zeo Maxwell',
    trigger: 'Schedule: Monthly, Monday',
    status: 'Active',
    lastRun: 'Jan 22, 8:00 AM',
  },
  {
    id: 'auto-6',
    name: 'Product Catalog Sync',
    createdBy: 'Zeo Maxwell',
    trigger: 'Schedule: Weekly, Monday',
    status: 'Active',
    lastRun: 'Today, 6:02 AM',
  },
  {
    id: 'auto-7',
    name: 'Check Out Date',
    createdBy: 'Lisa Dawson',
    trigger: 'Schedule: Weekly, Monday',
    status: 'Active',
    lastRun: 'Today, 11:45 AM',
  },
  {
    id: 'auto-8',
    name: 'Number Of Guests',
    createdBy: 'Lisa Dawson',
    trigger: 'Data Change',
    status: 'Active',
    lastRun: 'Today, 10:30 AM',
  },
  {
    id: 'auto-9',
    name: 'Number Of Nights',
    createdBy: 'Aaron Popelka',
    trigger: 'Data Change',
    status: 'Paused',
    lastRun: 'Jan 22, 8:00 AM',
  },
  {
    id: 'auto-10',
    name: 'Daily Rate',
    createdBy: 'Aaron Popelka',
    trigger: 'Data Change',
    status: 'Paused',
    lastRun: 'Jan 22, 8:00 AM',
  },
];

// ─── Activity Feed ─────────────────────────────────────────────────────────────

export const ACTIVITY_FEED: ActivityItem[] = [
  {
    id: 'act-1',
    iconBg: '#2e844a',
    iconText: 'DS',
    boldText: 'Back-in-Stock',
    description: 'Daily Customer Import',
    time: 'Completed • 2 minutes ago',
  },
  {
    id: 'act-2',
    iconBg: '#2e844a',
    iconText: 'DS',
    boldText: 'Back-in-Stock',
    description: 'Daily Customer Import',
    time: 'Completed • 2 minutes ago',
  },
  {
    id: 'act-3',
    iconBg: '#2e844a',
    iconText: 'WV',
    boldText: 'Weekly VIP Customer Scoring',
    description: 'Daily...',
    time: 'Completed • 2 minutes ago',
  },
  {
    id: 'act-4',
    iconBg: '#ba0517',
    iconText: 'NA',
    boldText: 'New Note added',
    description: '2 minutes ago',
    time: '',
    byUser: 'Jake Ray',
  },
  {
    id: 'act-5',
    iconBg: '#0176d3',
    iconText: 'NU',
    boldText: '100 Users',
    description: 'Record Updated',
    time: '2 minutes ago',
  },
  {
    id: 'act-6',
    iconBg: '#706e6b',
    iconText: 'SA',
    boldText: '5 Automations',
    description: 'were recalled',
    time: '2 minutes ago',
  },
  {
    id: 'act-7',
    iconBg: '#0176d3',
    iconText: 'NU',
    boldText: '100 Users',
    description: 'Record Updated',
    time: '2 minutes ago',
  },
  {
    id: 'act-8',
    iconBg: '#2e844a',
    iconText: 'PA',
    boldText: 'Profile Refresh',
    description: 'Approved',
    time: '2 minutes ago',
    byUser: 'Patrick Nia',
  },
  {
    id: 'act-9',
    iconBg: '#706e6b',
    iconText: 'SA',
    boldText: '5 Automations',
    description: 'were recalled',
    time: '2 minutes ago',
  },
  {
    id: 'act-10',
    iconBg: '#2e844a',
    iconText: 'PA',
    boldText: 'Profile Refresh',
    description: 'Approved',
    time: '2 minutes ago',
    byUser: 'Patrick Nia',
  },
  {
    id: 'act-11',
    iconBg: '#2e844a',
    iconText: 'DS',
    boldText: 'Back-in-Stock',
    description: 'Daily Customer Import',
    time: 'Completed • 2 minutes ago',
  },
];

// ─── Run History ───────────────────────────────────────────────────────────────

export const RUN_HISTORY: RunRecord[] = [
  { id: 'rh-1',  runId: 'RUN-20260407-001...', startTime: 'Today, 2026 6:00 AM',       duration: '8m 12s', status: 'Success', records: '1,234,567', user: 'System' },
  { id: 'rh-2',  runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '1m 12s', status: 'Failed',  records: '--',         user: 'System' },
  { id: 'rh-3',  runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '8m 12s', status: 'Success', records: '21,732',     user: 'System' },
  { id: 'rh-4',  runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '8m 12s', status: 'Success', records: '23,303',     user: 'Mia Chen' },
  { id: 'rh-5',  runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '8m 12s', status: 'Success', records: '182',        user: 'Mia Chen' },
  { id: 'rh-6',  runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '8m 12s', status: 'Success', records: '2,333,444',  user: 'System' },
  { id: 'rh-7',  runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '1m 12s', status: 'Failed',  records: '--',         user: 'System' },
  { id: 'rh-8',  runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '1m 12s', status: 'Failed',  records: '--',         user: 'System' },
  { id: 'rh-9',  runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '1m 12s', status: 'Failed',  records: '--',         user: 'System' },
  { id: 'rh-10', runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '8m 12s', status: 'Success', records: '7,343,567',  user: 'System' },
  { id: 'rh-11', runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '8m 12s', status: 'Success', records: '32,234',     user: 'System' },
  { id: 'rh-12', runId: 'RUN-20260407-001',    startTime: 'February 12, 2026 6:0...',  duration: '8m 12s', status: 'Success', records: '11,999',     user: 'System' },
];

// ─── Automation Detail ─────────────────────────────────────────────────────────

export const AUTOMATION_DETAIL: AutomationDetail = {
  id: 'auto-1',
  name: 'Daily Customer Profile Refresh',
  type: 'Scheduled',
  lastModifiedDate: 'February 12, 2026 6:00 AM',
  createdBy: 'Mia Chen',
  createdDate: 'February 12, 2026 6:00 AM',
  lastModifiedBy: 'Robert Phillips',
  lastModifiedOn: 'February 12, 2026 6:00 AM',
  description: 'Automated refresh of customer profiles with latest engagement data, purch...',
  trigger: 'Schedule: Daily 6:00 AM',
  lastRun: 'February 12, 2026 6:00 AM',
  nextRun: 'February 13, 2026 6:00 AM',
  lastFailure: 'February 12, 2026 6:00 AM',
  createdOn: 'February 12, 2026 6:00 AM',
  overallSuccess: '95%',
  recordProcessed: '1.5m',
  workflowSteps: 'Plain 6',
  lastEdited: 'February 12, 2026 6:00 AM',
  aiSummary:
    'The Daily Customer Profile Refresh automation, created by Mia Chen, processes approximately 1.5 million records per run with an average duration of 1 minute 39 seconds. While the system maintains an 80% success rate across 12 completed runs, it has encountered 3 failures, including a string of consecutive errors in mid-February.',
  healthCompleted: 12,
  healthFailed: 3,
  healthAvgRunTime: '1m 39s',
  healthSuccessRate: 80,
};
