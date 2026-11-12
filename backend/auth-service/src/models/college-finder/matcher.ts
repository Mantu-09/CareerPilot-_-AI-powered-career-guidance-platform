/**
 * College Finder — Shared Matcher (Delegates to institutionNameMatcher)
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
  matchInstitution,
};

export const matchNirfInstitution = matchInstitution;
