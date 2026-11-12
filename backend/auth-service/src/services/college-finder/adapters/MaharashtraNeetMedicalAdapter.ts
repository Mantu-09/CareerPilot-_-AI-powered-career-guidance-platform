/**
 * College Finder — Maharashtra NEET-UG 85% State Quota Medical Adapter (Phase 9)
 *
 * Counselling: State CET Cell Maharashtra (NEET-UG Medical Counselling)
 * Stream: Medical (MBBS / BDS)
 * Exam: NEET-UG
 * Quota: State Quota 85% (Distinguished from 15% MCC All India Quota)
 * Metric: Rank (All India Rank - AIR)
 */

import { BaseStateAdapter } from './BaseStateAdapter';
import { StateCutoffFileDescriptor, RawStateCutoffRow } from './types';

export class MaharashtraNeetMedicalAdapter extends BaseStateAdapter {
  readonly state = 'Maharashtra';
  readonly counsellingBody = 'MAHA-NEET';
  readonly exam = 'NEET-UG';
  readonly stream = 'Medical' as const;
  readonly rankKind = 'rank' as const;

  async parse(rawBuffer: Buffer, descriptor: StateCutoffFileDescriptor): Promise<RawStateCutoffRow[]> {
    const content = rawBuffer.toString('utf8');

    if (descriptor.format === 'json' || content.trim().startsWith('[')) {
      const parsed = JSON.parse(content);
      return parsed.map((item: any) => ({
        instituteCode: item.instituteCode || item.collegeCode || '',
        instituteNameRaw: item.instituteName || item.collegeName || '',
        programCode: item.programCode || 'MBBS',
        programNameRaw: item.programName || item.degree || 'MBBS',
        stateCategoryCode: item.categoryCode || item.seatCategory || 'OPEN_SQ',
        quotaRaw: 'State Quota 85%',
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
          programCode: parts[2] || 'MBBS',
          programNameRaw: parts[3] || 'MBBS',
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
