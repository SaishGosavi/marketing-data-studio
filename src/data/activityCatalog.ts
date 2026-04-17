/**
 * Single source of truth for activity groupings, labels, and prompt synonyms.
 *
 * All label text derives from ACTIVITY_META so palette sidebar, step footer,
 * and the prompt parser stay aligned when new kinds are added.
 */
import {
  ACTIVITY_META,
  SOURCE_ACTIVITY_KINDS,
  STEP_ACTIVITY_KINDS,
} from '@/constants/builder';
import type { ActivityKind } from '@/types/builder';

// ─── Palette sections ─────────────────────────────────────────────────────────
// ActivityPalette maps over these instead of hard-coding two <PaletteSection>
// blocks, so section titles and kind lists cannot drift.

export interface PaletteSection {
  id: string;
  title: string;
  kinds: ActivityKind[];
}

export const PALETTE_SECTIONS: PaletteSection[] = [
  { id: 'sources',    title: 'Starting Sources', kinds: SOURCE_ACTIVITY_KINDS },
  { id: 'activities', title: 'Activities',        kinds: STEP_ACTIVITY_KINDS  },
];

// ─── Step activity catalog (used by footer + prompt parser) ───────────────────

export interface CatalogEntry {
  kind: ActivityKind;
  label: string;
  /** Lowercase keywords for heuristic substring matching in the prompt bar. */
  synonyms: string[];
}

export const STEP_ACTIVITY_CATALOG: CatalogEntry[] = [
  {
    kind: 'run_data_stream',
    label: ACTIVITY_META.run_data_stream.label,
    synonyms: ['stream', 'data stream', 'kinesis', 'kafka', 'pubsub', 'event hub'],
  },
  {
    kind: 'run_data_transform',
    label: ACTIVITY_META.run_data_transform.label,
    synonyms: ['transform', 'sql', 'dbt', 'spark', 'python', 'etl', 'pipeline'],
  },
  {
    kind: 'refresh_segment',
    label: ACTIVITY_META.refresh_segment.label,
    synonyms: ['segment', 'audience', 'cohort', 'behavioral', 'demographic'],
  },
  {
    kind: 'trigger_activation',
    label: ACTIVITY_META.trigger_activation.label,
    synonyms: ['activation', 'email', 'sms', 'push', 'ad', 'social', 'send', 'deliver'],
  },
  {
    kind: 'run_identity_resolution',
    label: ACTIVITY_META.run_identity_resolution.label,
    synonyms: ['identity', 'resolution', 'match', 'stitch', 'dedupe', 'unify', 'graph'],
  },
  {
    kind: 'refresh_data_graph',
    label: ACTIVITY_META.refresh_data_graph.label,
    synonyms: ['data graph', 'refresh graph', 'knowledge graph', 'product graph', 'relationship'],
  },
  {
    kind: 'run_calculated_insights',
    label: ACTIVITY_META.run_calculated_insights.label,
    synonyms: ['insights', 'calculated', 'clv', 'churn', 'score', 'propensity', 'revenue', 'prediction'],
  },
];
