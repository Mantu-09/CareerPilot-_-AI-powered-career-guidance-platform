/**
 * College Finder — NIRF Matcher (Thin Wrapper around institutionNameMatcher)
 *
 * Re-exports the unified matching logic from institutionNameMatcher.ts for
 * backward compatibility with existing callers.
 */

import { Sequelize } from 'sequelize';
import {
  matchInstitution,
  MatchInput,
  MatchResult,
  CandidateRecord,
  expandAcronyms,
  ACRONYM_MAP,
  normalizeInstitutionName,
} from './institutionNameMatcher';

export {
  MatchInput,
  CandidateRecord,
  MatchResult,
  expandAcronyms,
  ACRONYM_MAP,
  normalizeInstitutionName,
};

/**
 * Backward compatibility wrapper for NIRF importer.
 */
export async function matchNirfInstitution(
  seq: Sequelize,
  input: MatchInput,
): Promise<MatchResult> {
  return matchInstitution(seq, input);
}
