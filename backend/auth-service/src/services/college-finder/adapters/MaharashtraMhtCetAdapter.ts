/**
 * College Finder — Maharashtra MHT-CET Engineering Adapter (Phase 9)
 *
 * Counselling: State CET Cell Maharashtra (CAP Rounds 1-3)
 * Stream: Engineering (B.E. / B.Tech)
 * Metric: Rank (State Merit Rank / All India Rank)
 * Quotas: Home University (HU), Other than Home University (OHU), State Level (SL), TFWS
 */

import { BaseStateAdapter } from './BaseStateAdapter';
import { StateCutoffFileDescriptor, RawStateCutoffRow } from './types';

export class MaharashtraMhtCetAdapter extends BaseStateAdapter {
  readonly state = 'Maharashtra';
  readonly counsellingBody = 'MHT-CET';
  readonly exam = 'MHT-CET';
  readonly stream = 'Engineering' as const;
  readonly rankKind = 'rank' as const;

  async parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]> {
    const content = rawBuffer.toString('utf8');

    // Supports JSON format for staged structured imports or CSV
    if (descriptor.format === 'json' || content.trim().startsWith('[')) {
      const parsed = JSON.parse(content);
      return parsed.map((item: any) => ({
        instituteCode: item.instituteCode || item.collegeCode || '',
        instituteNameRaw: item.instituteName || item.collegeName || '',
        programCode: item.programCode || '',
        programNameRaw: item.programName || item.branch || '',
        stateCategoryCode: item.categoryCode || item.seatCategory || 'GOPENH',
        quotaRaw: item.quota || 'Home University',
        genderPoolRaw: item.genderPool || 'Gender-Neutral',
        openingRank: item.openingRank ? parseInt(item.openingRank, 10) : null,
        closingRank: item.closingRank ? parseInt(item.closingRank, 10) : null,
        rankKind: 'rank',
        round: descriptor.round,
        year: descriptor.year,
      }));
    }

    // CSV fallback
    const lines = content.split('\n').filter((l) => l.trim().length > 0);
    const rows: RawStateCutoffRow[] = [];
    // Skip header line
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
