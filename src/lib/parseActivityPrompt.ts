/**
 * Heuristic prompt parser — client-side only, no network.
 *
 * Takes a free-text string and returns the catalog ActivityKinds the user
 * most likely intends to add, by substring-matching label and synonyms.
 *
 * ─── Manual test matrix ──────────────────────────────────────────────────────
 *   Input                          → Expected matches (kinds)
 *   "stream"                       → run_data_stream
 *   "run data transform"           → run_data_transform
 *   "segment"                      → refresh_segment
 *   "send email activation"        → trigger_activation
 *   "identity and segment"         → run_identity_resolution, refresh_segment
 *   "Run Data Stream and insights" → run_data_stream, run_calculated_insights
 *   "stream sql segment"           → run_data_stream, run_data_transform, refresh_segment
 *   "trigger"                      → trigger_activation  (synonym hit; NOT a source kind)
 *   "xyz unknown"                  → [] + noMatchReason hint
 *   "  RUN DATA STREAM  "          → run_data_stream     (trim + lowercase)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { STEP_ACTIVITY_CATALOG } from '@/data/activityCatalog';
import type { ActivityKind } from '@/types/builder';

const MAX_MATCHES = 5;

export interface ParseResult {
  matches: ActivityKind[];
  /** Set when matches is empty; human-readable hint for the prompt bar UI. */
  noMatchReason?: string;
}

/**
 * Returns up to MAX_MATCHES (5) step activity kinds whose label or synonyms
 * contain any word/phrase from the normalized prompt.
 *
 * Order follows catalog order; duplicates are removed.
 */
export function parseActivityPrompt(raw: string): ParseResult {
  const normalized = raw.trim().toLowerCase();

  if (!normalized) {
    return {
      matches: [],
      noMatchReason: 'Type a keyword to find activities.',
    };
  }

  const seen = new Set<ActivityKind>();
  const matches: ActivityKind[] = [];

  for (const entry of STEP_ACTIVITY_CATALOG) {
    if (matches.length >= MAX_MATCHES) break;
    if (seen.has(entry.kind)) continue;

    const labelNorm = entry.label.toLowerCase();
    const hit =
      normalized.includes(labelNorm) ||
      labelNorm.includes(normalized) ||
      entry.synonyms.some(
        (s) => normalized.includes(s) || s.includes(normalized)
      );

    if (hit) {
      seen.add(entry.kind);
      matches.push(entry.kind);
    }
  }

  if (matches.length === 0) {
    const hints = STEP_ACTIVITY_CATALOG.slice(0, 3)
      .map((e) => e.label)
      .join(', ');
    return {
      matches: [],
      noMatchReason: `No matching activities — try names like ${hints}…`,
    };
  }

  return { matches };
}
