/**
 * College Finder — CLAT National Law Adapter (Phase 10)
 *
 * Counselling: Consortium of National Law Universities (Consortium of NLUs)
 * Stream: Law (B.A. LL.B. Hons, B.B.A. LL.B. Hons, LL.M.)
 * Metric: Rank (All India Rank)
 * Participating Institutes: 24+ National Law Universities across India
 */

import { BaseStateAdapter } from './BaseStateAdapter';
import { StateCutoffFileDescriptor, RawStateCutoffRow } from './types';

export class ClatLawAdapter extends BaseStateAdapter {
  readonly state = 'All India';
  readonly counsellingBody = 'Consortium of NLUs';
  readonly exam = 'CLAT';
  readonly stream = 'Law' as const;
  readonly rankKind = 'rank' as const;

  async parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]> {
    const content = rawBuffer.toString('utf8');

    // JSON format
    if (descriptor.format === 'json' || content.trim().startsWith('[')) {
      const parsed = JSON.parse(content);
      return parsed.map((item: any) => ({
        instituteCode: item.instituteCode || item.institute_code || item.collegeCode || item.nluCode || '',
        instituteNameRaw: item.instituteName || item.institute_name || item.collegeName || '',
        programCode: item.programCode || item.program_code || 'BA-LLB',
        programNameRaw: item.programName || item.program_name || item.course || 'B.A. LL.B. (Hons.)',
        stateCategoryCode: item.categoryCode || item.category || 'GENERAL',
        quotaRaw: item.quota || 'All India',
        genderPoolRaw: item.genderPool || (item.category === 'WOMEN' ? 'Female-only' : 'Gender-Neutral'),
        openingRank: (item.openingRank ?? item.opening_rank) != null ? parseInt(String(item.openingRank ?? item.opening_rank), 10) : null,
        closingRank: (item.closingRank ?? item.closing_rank) != null ? parseInt(String(item.closingRank ?? item.closing_rank), 10) : null,
        rankKind: 'rank',
        cutoffMethod: 'official',
        round: descriptor.round,
        year: descriptor.year,
      }));
    }

    // CSV format: InstituteCode/AISHE, InstituteName, ProgramName, Category, OpeningRank, ClosingRank, Quota
    const lines = content.split('\n').filter((l) => l.trim().length > 0);
    const rows: RawStateCutoffRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
      if (parts.length >= 6) {
        rows.push({
          instituteCode: parts[0],
          instituteNameRaw: parts[1],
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
