/**
 * College Finder — AILET Law Adapter (Phase 10)
 *
 * Counselling: National Law University, Delhi (NLU Delhi)
 * Stream: Law (B.A. LL.B. Hons, LL.M.)
 * Metric: Rank (All India Rank)
 * Participating Institute: NLU Delhi (independent of CLAT Consortium)
 */

import { BaseStateAdapter } from './BaseStateAdapter';
import { StateCutoffFileDescriptor, RawStateCutoffRow } from './types';

export class AiletLawAdapter extends BaseStateAdapter {
  readonly state = 'Delhi';
  readonly counsellingBody = 'NLU Delhi';
  readonly exam = 'AILET';
  readonly stream = 'Law' as const;
  readonly rankKind = 'rank' as const;

  async parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]> {
    const content = rawBuffer.toString('utf8');

    // JSON format
    if (descriptor.format === 'json' || content.trim().startsWith('[')) {
      const parsed = JSON.parse(content);
      return parsed.map((item: any) => ({
        instituteCode: item.instituteCode || item.collegeCode || 'U-0111',
        instituteNameRaw: item.instituteName || item.collegeName || 'National Law University, Delhi',
        programCode: item.programCode || 'BA-LLB',
        programNameRaw: item.programName || item.course || 'B.A. LL.B. (Hons.)',
        stateCategoryCode: item.categoryCode || item.category || 'GENERAL',
        quotaRaw: item.quota || (item.category?.includes('DELHI') ? 'Delhi Domicile' : 'All India'),
        genderPoolRaw: item.genderPool || 'Gender-Neutral',
        openingRank: item.openingRank ? parseInt(String(item.openingRank), 10) : null,
        closingRank: item.closingRank ? parseInt(String(item.closingRank), 10) : null,
        rankKind: 'rank',
        cutoffMethod: 'official',
        round: descriptor.round,
        year: descriptor.year,
      }));
    }

    // CSV format: InstituteCode, InstituteName, ProgramName, Category, OpeningRank, ClosingRank, Quota
    const lines = content.split('\n').filter((l) => l.trim().length > 0);
    const rows: RawStateCutoffRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
      if (parts.length >= 6) {
        rows.push({
          instituteCode: parts[0] || 'U-0111',
          instituteNameRaw: parts[1] || 'National Law University, Delhi',
          programCode: parts[2] || 'BA-LLB',
          programNameRaw: parts[3] || 'B.A. LL.B. (Hons.)',
          stateCategoryCode: parts[4] || 'GENERAL',
          openingRank: parts[5] ? parseInt(parts[5], 10) : null,
          closingRank: parseInt(parts[6] || parts[5], 10),
          quotaRaw: parts[7] || 'All India',
          rankKind: 'rank',
          cutoffMethod: 'official',
          round: descriptor.round,
          year: descriptor.year,
        });
      }
    }

    return rows;
  }
}
