/**
 * College Finder — Tamil Nadu TNEA Engineering Adapter (Phase 9 Task 3)
 *
 * Counselling: Directorate of Technical Education (DoTE) Tamil Nadu / Anna University
 * Stream: Engineering (B.E. / B.Tech)
 * Metric: SCORE (Aggregate Cutoff Mark out of 200: Maths 100 + Physics 50 + Chemistry 50)
 *
 * CRITICAL RULE (Task 3):
 * In TNEA, cutoffs are published as Aggregate Marks out of 200, NOT ranks.
 * For score-based cutoffs, HIGHER IS BETTER (openingScore >= closingScore).
 * Score rows must NEVER be presented as or mixed with rank rows.
 */

import { BaseStateAdapter } from './BaseStateAdapter';
import { StateCutoffFileDescriptor, RawStateCutoffRow } from './types';

export class TamilNaduTneaAdapter extends BaseStateAdapter {
  readonly state = 'Tamil Nadu';
  readonly counsellingBody = 'TNEA';
  readonly exam = 'TNEA';
  readonly stream = 'Engineering' as const;
  readonly rankKind = 'score' as const;
  readonly scoreMax = 200;

  constructor() {
    super(200);
  }

  async parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]> {
    const content = rawBuffer.toString('utf8');

    if (descriptor.format === 'json' || content.trim().startsWith('[')) {
      const parsed = JSON.parse(content);
      return parsed.map((item: any) => ({
        instituteCode: item.instituteCode || item.collegeCode || '',
        instituteNameRaw: item.instituteName || item.collegeName || '',
        programCode: item.programCode || '',
        programNameRaw: item.programName || item.branch || '',
        stateCategoryCode: item.categoryCode || item.community || item.seatCategory || 'OC',
        quotaRaw: item.quota || 'State Level',
        genderPoolRaw: 'Gender-Neutral',
        openingScore: item.openingScore ? parseFloat(item.openingScore) : (item.cutoffScore ? parseFloat(item.cutoffScore) + 2.0 : null),
        closingScore: item.closingScore ? parseFloat(item.closingScore) : (item.cutoffScore ? parseFloat(item.cutoffScore) : null),
        rankKind: 'score',
        round: descriptor.round,
        year: descriptor.year,
      }));
    }

    const lines = content.split('\n').filter((l) => l.trim().length > 0);
    const rows: RawStateCutoffRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
      if (parts.length >= 6) {
        rows.push({
          instituteCode: parts[0],
          instituteNameRaw: parts[1],
          programCode: parts[2] || '',
          programNameRaw: parts[3],
          stateCategoryCode: parts[4],
          closingScore: parseFloat(parts[5]),
          openingScore: parts[6] ? parseFloat(parts[6]) : null,
          rankKind: 'score',
          round: descriptor.round,
          year: descriptor.year,
        });
      }
    }

    return rows;
  }
}
