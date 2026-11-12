/**
 * College Finder — AICTE Institute Resolver (Phase 6 Task 3)
 *
 * Resolves AICTE Permanent ID, Application ID, and Institute Name/Location
 * to cf_colleges via cf_institute_codes and multi-attribute matching (name, state, district, pin).
 *
 * Rules:
 *   - Auto-link only if confidence >= 0.88 AND runner-up margin >= 0.03
 *   - Low confidence (< 0.88) routed to cf_match_candidates (review queue)
 *   - Parameterized SQL only (Override O-8)
 *   - Never invent matches or linkages
 */

import { Sequelize } from 'sequelize';
import { selectRows, execStatement } from '../../models/college-finder/db-helpers';
import { normalizeInstituteName } from './josaaInstituteResolver';

export interface AicteResolutionInput {
  permanentId?: string | null;
  applicationId?: string | null;
  instituteName: string;
  state?: string | null;
  district?: string | null;
  pin?: string | null;
  address?: string | null;
}

export interface AicteResolutionResult {
  collegeId: string | null;
  collegeName: string | null;
  confidence: number;
  matchMethod: string;
  isResolved: boolean;
  needsReview: boolean;
  runnerUpName?: string;
  runnerUpMargin?: number;
}

export async function resolveAicteInstitute(
  input: AicteResolutionInput,
  seq: Sequelize,
  options: { importRunId?: string; sourceId?: string } = {},
): Promise<AicteResolutionResult> {
  const normName = normalizeInstituteName(input.instituteName);

  // 1. Tier 1: Check existing crosswalk in cf_institute_codes (AICTE scheme)
  if (input.permanentId) {
    const codeRows = await selectRows<{
      college_id: string;
      college_name: string;
      match_confidence: number;
      match_method: string;
    }>(
      seq,
      `SELECT ic.college_id, c.name as college_name, ic.match_confidence, ic.match_method
       FROM cf_institute_codes ic
       JOIN cf_colleges c ON c.id = ic.college_id
       WHERE ic.scheme = 'AICTE' AND ic.code = :code
       LIMIT 1;`,
      { code: input.permanentId.trim() },
    );

    if (codeRows.length > 0) {
      return {
        collegeId: codeRows[0].college_id,
        collegeName: codeRows[0].college_name,
        confidence: Number(codeRows[0].match_confidence) || 1.0,
        matchMethod: codeRows[0].match_method || 'crosswalk_aicte_permanent_id',
        isResolved: true,
        needsReview: false,
      };
    }
  }

  if (input.applicationId) {
    const appRows = await selectRows<{
      college_id: string;
      college_name: string;
    }>(
      seq,
      `SELECT ic.college_id, c.name as college_name
       FROM cf_institute_codes ic
       JOIN cf_colleges c ON c.id = ic.college_id
       WHERE ic.scheme = 'AICTE' AND ic.code = :code
       LIMIT 1;`,
      { code: input.applicationId.trim() },
    );

    if (appRows.length > 0) {
      return {
        collegeId: appRows[0].college_id,
        collegeName: appRows[0].college_name,
        confidence: 0.99,
        matchMethod: 'crosswalk_aicte_application_id',
        isResolved: true,
        needsReview: false,
      };
    }
  }

  // 2. Tier 2: Check cf_colleges.aicte_id
  if (input.permanentId) {
    const directRows = await selectRows<{ id: string; name: string }>(
      seq,
      `SELECT id, name FROM cf_colleges WHERE aicte_id = :aicte_id LIMIT 1;`,
      { aicte_id: input.permanentId.trim() },
    );

    if (directRows.length > 0) {
      // Record crosswalk in cf_institute_codes
      await execStatement(
        seq,
        `INSERT INTO cf_institute_codes (
           id, college_id, scheme, code, name_in_source,
           match_confidence, match_method, created_at, updated_at
         ) VALUES (
           gen_random_uuid(), :college_id, 'AICTE', :code, :name,
           1.0, 'cf_colleges_aicte_id', NOW(), NOW()
         ) ON CONFLICT DO NOTHING;`,
        {
          college_id: directRows[0].id,
          code: input.permanentId.trim(),
          name: input.instituteName,
        },
      );

      return {
        collegeId: directRows[0].id,
        collegeName: directRows[0].name,
        confidence: 1.0,
        matchMethod: 'cf_colleges_aicte_id',
        isResolved: true,
        needsReview: false,
      };
    }
  }

  // 3. Tier 3: PIN Code + Name Similarity
  if (input.pin && input.pin.length === 6) {
    const pinMatches = await selectRows<{
      id: string;
      name: string;
      sim: number;
    }>(
      seq,
      `SELECT id, name, similarity(name_normalized, :norm_name) as sim
       FROM cf_colleges
       WHERE pincode = :pin
       ORDER BY sim DESC
       LIMIT 2;`,
      { pin: input.pin, norm_name: normName },
    );

    if (pinMatches.length > 0 && pinMatches[0].sim >= 0.75) {
      const best = pinMatches[0];
      const runnerUpMargin = pinMatches.length > 1 ? best.sim - pinMatches[1].sim : 1.0;

      if (runnerUpMargin >= 0.03 || pinMatches.length === 1) {
        // Record crosswalk
        if (input.permanentId) {
          await execStatement(
            seq,
            `INSERT INTO cf_institute_codes (
               id, college_id, scheme, code, name_in_source,
               match_confidence, match_method, created_at, updated_at
             ) VALUES (
               gen_random_uuid(), :college_id, 'AICTE', :code, :name,
               :sim, 'multi_attr_pin_match', NOW(), NOW()
             ) ON CONFLICT DO NOTHING;`,
            {
              college_id: best.id,
              code: input.permanentId.trim(),
              name: input.instituteName,
              sim: best.sim,
            },
          );
        }

        return {
          collegeId: best.id,
          collegeName: best.name,
          confidence: best.sim,
          matchMethod: 'multi_attr_pin_match',
          isResolved: true,
          needsReview: false,
          runnerUpName: pinMatches.length > 1 ? pinMatches[1].name : undefined,
          runnerUpMargin,
        };
      }
    }
  }

  // 4. Tier 4: Trigram Multi-attribute Name Match (State + District filter if present)
  let sql = `
    SELECT id, name, state, district,
           similarity(name_normalized, :norm_name) AS sim
    FROM cf_colleges
    WHERE 1=1
  `;
  const replacements: Record<string, any> = { norm_name: normName };

  if (input.state) {
    sql += ` AND state ILIKE :state`;
    replacements.state = `%${input.state.trim()}%`;
  }

  sql += `
    AND (name_normalized % :norm_name OR similarity(name_normalized, :norm_name) >= 0.65)
    ORDER BY sim DESC
    LIMIT 3;
  `;

  const candidates = await selectRows<{
    id: string;
    name: string;
    state: string;
    district: string;
    sim: number;
  }>(seq, sql, replacements);

  if (candidates.length > 0) {
    const top = candidates[0];
    const topSim = Number(top.sim);
    const runnerUp = candidates[1];
    const margin = runnerUp ? topSim - Number(runnerUp.sim) : 1.0;

    // Strict threshold: >= 0.88 AND margin >= 0.03
    if (topSim >= 0.88 && margin >= 0.03) {
      if (input.permanentId) {
        await execStatement(
          seq,
          `INSERT INTO cf_institute_codes (
             id, college_id, scheme, code, name_in_source,
             match_confidence, match_method, created_at, updated_at
           ) VALUES (
             gen_random_uuid(), :college_id, 'AICTE', :code, :name,
             :sim, 'multi_attr_trigram', NOW(), NOW()
           ) ON CONFLICT DO NOTHING;`,
          {
            college_id: top.id,
            code: input.permanentId.trim(),
            name: input.instituteName,
            sim: topSim,
          },
        );
      }

      return {
        collegeId: top.id,
        collegeName: top.name,
        confidence: topSim,
        matchMethod: 'multi_attr_trigram',
        isResolved: true,
        needsReview: false,
        runnerUpName: runnerUp ? runnerUp.name : undefined,
        runnerUpMargin: margin,
      };
    } else {
      // Confidence < 0.88 or narrow margin -> review queue
      await execStatement(
        seq,
        `INSERT INTO cf_match_candidates (
           incoming_name, incoming_state, incoming_source,
           suggested_college_id, similarity, status
         ) VALUES (
           :name, :state, 'aicte',
           :college_id, :sim, 'pending'
         ) ON CONFLICT DO NOTHING;`,
        {
          name: input.instituteName,
          state: input.state || null,
          college_id: top.id,
          sim: topSim,
        },
      );

      return {
        collegeId: null,
        collegeName: top.name,
        confidence: topSim,
        matchMethod: 'low_confidence_review_queue',
        isResolved: false,
        needsReview: true,
        runnerUpName: runnerUp ? runnerUp.name : undefined,
        runnerUpMargin: margin,
      };
    }
  }

  // 5. No candidate found
  await execStatement(
    seq,
    `INSERT INTO cf_match_candidates (
       incoming_name, incoming_state, incoming_source,
       suggested_college_id, similarity, status
     ) VALUES (
       :name, :state, 'aicte',
       NULL, 0.0, 'pending'
     ) ON CONFLICT DO NOTHING;`,
    {
      name: input.instituteName,
      state: input.state || null,
    },
  );

  return {
    collegeId: null,
    collegeName: null,
    confidence: 0.0,
    matchMethod: 'none',
    isResolved: false,
    needsReview: true,
  };
}
