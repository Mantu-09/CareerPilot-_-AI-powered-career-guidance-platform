/**
 * College Finder — Uttar Pradesh UPTAC Engineering Adapter (Phase 9)
 *
 * Counselling: Dr. A.P.J. Abdul Kalam Technical University (AKTU) / UPTAC
 * Stream: Engineering (B.Tech)
 * Metric: Rank (JEE Main Common Rank List - CRL)
 * Quotas: Home State (HS 85%), All India (AI 15%), OPEN, BC, SC, ST, EWS
 */

import { BaseStateAdapter } from './BaseStateAdapter';
import { StateCutoffFileDescriptor, RawStateCutoffRow } from './types';

export class UttarPradeshUptacAdapter extends BaseStateAdapter {
  readonly state = 'Uttar Pradesh';
  readonly counsellingBody = 'UPTAC';
  readonly exam = 'JEE-Main';
  readonly stream = 'Engineering' as const;
  readonly rankKind = 'rank' as const;

  async parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]> {
    const content = rawBuffer.toString('utf8');

    if (descriptor.format === 'json' || content.trim().startsWith('[')) {
      const parsed = JSON.parse(content);
      return parsed.map((item: any) => ({
        instituteCode: item.instituteCode || item.collegeCode || '',
        instituteNameRaw: item.instituteName || item.collegeName || '',
        programCode: item.programCode || '',
        programNameRaw: item.programName || item.branch || '',
        stateCategoryCode: item.categoryCode || item.seatCategory || 'OPEN_HS',
        quotaRaw: item.quota || (item.categoryCode?.includes('AI') ? 'All India' : 'Home State'),
        genderPoolRaw: item.genderPool || 'Gender-Neutral',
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
