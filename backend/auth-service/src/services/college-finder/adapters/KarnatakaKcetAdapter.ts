/**
 * College Finder — Karnataka KCET Engineering Adapter (Phase 9)
 *
 * Counselling: Karnataka Examinations Authority (KEA)
 * Stream: Engineering (B.E. / B.Tech)
 * Metric: Rank (General Merit & Category Ranks)
 * Quotas: General Merit (GM), Categories 1, 2A, 2B, 3A, 3B, SC, ST, Rural, Kannada Medium, 371J
 */

import { BaseStateAdapter } from './BaseStateAdapter';
import { StateCutoffFileDescriptor, RawStateCutoffRow } from './types';

export class KarnatakaKcetAdapter extends BaseStateAdapter {
  readonly state = 'Karnataka';
  readonly counsellingBody = 'KCET';
  readonly exam = 'KCET';
  readonly stream = 'Engineering' as const;
  readonly rankKind = 'rank' as const;

  async parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]> {
    const content = rawBuffer.toString('utf8');

    if (descriptor.format === 'json' || content.trim().startsWith('[')) {
      const parsed = JSON.parse(content);
      return parsed.map((item: any) => ({
        rawState: this.state,
        counsellingBody: this.counsellingBody,
        instituteCode: item.instituteCode || item.collegeCode || '',
        instituteNameRaw: item.instituteName || item.collegeName || '',
        programCode: item.programCode || '',
        programNameRaw: item.programName || item.branch || '',
        stateCategoryCode: item.categoryCode || item.seatCategory || 'GM',
        quotaRaw: item.quota || 'State Level',
        genderPoolRaw: 'Gender-Neutral',
        openingRank: item.openingRank ? parseInt(item.openingRank, 10) : null,
        closingRank: item.closingRank ? parseInt(item.closingRank, 10) : null,
        rankKind: 'rank',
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
          closingRank: parseInt(parts[5], 10),
          openingRank: parts[6] ? parseInt(parts[6], 10) : null,
          rankKind: 'rank',
          round: descriptor.round,
          year: descriptor.year,
        });
      }
    }

    return rows;
  }
}
