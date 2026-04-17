import type { LucideIcon } from 'lucide-react';
import {
  Zap,
  Clock,
  FolderUp,
  Activity,
  Shuffle,
  RefreshCw,
  Sparkles,
  Fingerprint,
  BarChart3,
  Lightbulb,
} from 'lucide-react';
import type { ActivityKind } from '@/types/builder';

const ICON_MAP: Record<ActivityKind, LucideIcon> = {
  trigger: Zap,
  schedule: Clock,
  file_drop: FolderUp,
  run_data_stream: Activity,
  run_data_transform: Shuffle,
  refresh_segment: RefreshCw,
  trigger_activation: Sparkles,
  run_identity_resolution: Fingerprint,
  refresh_data_graph: BarChart3,
  run_calculated_insights: Lightbulb,
};

interface ActivityIconProps {
  kind: ActivityKind;
  size?: number;
  color?: string;
}

export function ActivityIcon({ kind, size = 14, color }: ActivityIconProps) {
  const Icon = ICON_MAP[kind];
  return <Icon size={size} color={color} strokeWidth={2} />;
}
