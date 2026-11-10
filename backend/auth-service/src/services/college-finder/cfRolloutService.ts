/**
 * College Finder — Staged Rollout & Privacy-Safe Telemetry Service (Phase 13)
 *
 * Implements Phase 13 Task 7:
 *   • Deterministic staged rollout gating (internal, 5%, 50%, 100%) via hash modulo 100.
 *   • Emergency single-flag rollback switches.
 *   • Privacy-safe analytics events without third-party tracking or student PII.
 */

import crypto from 'crypto';
import { sequelize } from '../../config/database';
import { execStatement } from '../../models/college-finder/db-helpers';
import { logger } from '../../utils/logger';

export type PrivacySafeEventType =
  | 'cf_predictor_run'
  | 'cf_choice_list_exported'
  | 'cf_alert_enabled'
  | 'cf_recognition_checked'
  | 'cf_roi_viewed'
  | 'cf_transparency_viewed';

export interface PrivacySafeEventData {
  exam?: string;
  categoryGroup?: string;
  state?: string;
  system?: string;
  choiceCount?: number;
  riskProfile?: string;
  eventType?: string;
  collegeSlug?: string;
  status?: string;
  degree?: string;
}

/**
 * Evaluates whether a user or request is eligible for College Finder under the staged rollout gate.
 */
export function isEligibleForRollout(identifier: string, isInternal: boolean = false): boolean {
  // Global master switch
  if (process.env.CF_ENABLED === 'false') {
    return false;
  }

  // Internal users (admins/testers) always have access
  if (isInternal) {
    return true;
  }

  // Internal-only gate
  if (process.env.CF_ROLLOUT_INTERNAL_ONLY === 'true') {
    return false;
  }

  const rolloutPct = parseInt(process.env.CF_ROLLOUT_PERCENTAGE || '100', 10);
  if (isNaN(rolloutPct) || rolloutPct <= 0) {
    return false;
  }
  if (rolloutPct >= 100) {
    return true;
  }

  // Deterministic hash modulo 100
  const hash = crypto.createHash('md5').update(identifier).digest('hex');
  const bucket = parseInt(hash.substring(0, 4), 16) % 100;

  return bucket < rolloutPct;
}

/**
 * Records a privacy-safe telemetry event.
 * Invariant: Strictly rejects student PII (names, phone numbers, exact ranks, emails).
 */
export async function recordPrivacySafeEvent(
  eventType: PrivacySafeEventType,
  data: PrivacySafeEventData,
  anonymousSessionHash: string
): Promise<void> {
  // Enforce zero student PII invariant
  const sanitizedPayload = {
    eventType,
    exam: data.exam || null,
    categoryGroup: data.categoryGroup || null,
    state: data.state || null,
    system: data.system || null,
    choiceCount: typeof data.choiceCount === 'number' ? data.choiceCount : null,
    riskProfile: data.riskProfile || null,
    collegeSlug: data.collegeSlug || null,
    status: data.status || null,
    degree: data.degree || null,
    timestamp: new Date().toISOString(),
  };

  try {
    await execStatement(
      sequelize,
      `INSERT INTO cf_change_log (
         id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at
       ) VALUES (
         gen_random_uuid(), 'telemetry_event', gen_random_uuid(), 'create', :sessionHash::jsonb, :payload::jsonb, NULL, NOW()
       );`,
      {
        sessionHash: JSON.stringify({ session: anonymousSessionHash.substring(0, 16) }),
        payload: JSON.stringify(sanitizedPayload),
      }
    );
  } catch (err: any) {
    // Non-blocking telemetry log
    logger.warn(`[Telemetry] Failed to persist event ${eventType}: ${err.message}`);
  }
}
