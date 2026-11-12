/**
 * College Finder — CUET Central Universities Adapter (Phase 10)
 *
 * Counselling: University of Delhi Common Seat Allocation System (DU CSAS)
 * Stream: Central Universities (Arts, Science, Commerce, Management)
 * Metric: Score (CUET Normalized Merit Score, out of 800)
 * Cutoff Method: 'derived_from_allotment' (Closing scores derived from official allocation lists)
 *
 * Note: DU CSAS publishes allocation rounds rather than official cutoff rank tables.
 * Last-allotted scores are derived from candidate allocations and explicitly labeled as derived.
 */

import { BaseStateAdapter } from './BaseStateAdapter';
import { StateCutoffFileDescriptor, RawStateCutoffRow } from './types';

export class CuetCentralUnivAdapter extends BaseStateAdapter {
  readonly state = 'Delhi';
  readonly counsellingBody = 'DU CSAS';
  readonly exam = 'CUET';
  readonly stream = 'CentralUniv' as const;
  readonly rankKind = 'score' as const;

  constructor() {
    super(800); // CUET UG 4-subject merit maximum is usually 800
  }

  async parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]> {
    const content = rawBuffer.toString('utf8');

    // JSON format
    if (descriptor.format === 'json' || content.trim().startsWith('[')) {
      const parsed = JSON.parse(content);
      return parsed.map((item: any) => ({
        instituteCode: item.instituteCode || item.institute_code || item.collegeCode || '',
        instituteNameRaw: item.instituteName || item.institute_name || item.collegeName || '',
        programCode: item.programCode || item.program_code || '',
        programNameRaw: item.programName || item.program_name || item.course || '',
        stateCategoryCode: item.categoryCode || item.category || 'UR',
        quotaRaw: item.quota || 'All India',
        genderPoolRaw: item.genderPool || 'Gender-Neutral',
        openingScore: (item.openingScore ?? item.opening_score) != null ? parseFloat(String(item.openingScore ?? item.opening_score)) : null,
        closingScore: (item.closingScore ?? item.closing_score) != null ? parseFloat(String(item.closingScore ?? item.closing_score)) : (item.allottedScore ?? item.allotted_score) != null ? parseFloat(String(item.allottedScore ?? item.allotted_score)) : null,
        rankKind: 'score',
        cutoffMethod: 'derived_from_allotment', // Explicitly labeled as derived
        round: descriptor.round,
        year: descriptor.year,
      }));
    }

    // CSV format: InstituteCode, InstituteName, ProgramName, Category, ClosingScore, OpeningScore, Quota
    const lines = content.split('\n').filter((l) => l.trim().length > 0);
    const rows: RawStateCutoffRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
      if (parts.length >= 5) {
        rows.push({
          instituteCode: parts[0],
          instituteNameRaw: parts[1],
          programCode: parts[2] || '',
          programNameRaw: parts[3],
          stateCategoryCode: parts[4] || 'UR',
          closingScore: parseFloat(parts[5]),
          openingScore: parts[6] ? parseFloat(parts[6]) : null,
          quotaRaw: parts[7] || 'All India',
          rankKind: 'score',
          cutoffMethod: 'derived_from_allotment',
          round: descriptor.round,
          year: descriptor.year,
        });
      }
    }

    return rows;
  }
}
