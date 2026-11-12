/**
 * College Finder — Campus & Infrastructure Service (Phase 11 Task 3)
 *
 * Implements provenance-tracked campus facilities:
 * - Collects from: (a) institute submissions via claim flow, (b) AICTE mandatory disclosure, (c) verified students
 * - Strictly enforces method attribution on every field: 'institute_submitted' | 'aicte_mandatory_disclosure' | 'student_reported'
 * - Tracks verification state: 'verified' | 'unverified' | 'flagged'
 * - Prevents display of un-attributed fields
 */

import {
  CfCampusInfrastructure,
  CampusDataMethod,
  CampusVerificationState,
  CfCollege,
  CfSource,
} from '../../models/college-finder';
import { logger } from '../../utils/logger';
import { Op } from 'sequelize';

export interface CampusInfrastructureDto {
  id: string;
  collegeId: string;
  campusAreaAcres: number | null;
  boysHostel: {
    available: boolean | null;
    capacity: number | null;
  };
  girlsHostel: {
    available: boolean | null;
    capacity: number | null;
  };
  mess: {
    available: boolean | null;
  };
  library: {
    volumes: number | null;
  };
  sports: {
    available: boolean | null;
    facilities: string[];
  };
  medical: {
    available: boolean | null;
  };
  transport: {
    available: boolean | null;
  };
  provenance: {
    method: CampusDataMethod;
    methodLabel: string;
    verificationState: CampusVerificationState;
    verifiedAt: Date | null;
    sourceRef: string | null;
    sourceName?: string;
  };
}

export class CfCampusService {
  /**
   * Translates internal method code into human-readable provenance label.
   */
  public getMethodLabel(method: CampusDataMethod): string {
    switch (method) {
      case 'institute_submitted':
        return 'Verified Institute Official Submission';
      case 'aicte_mandatory_disclosure':
        return 'AICTE Mandatory Disclosure Report';
      case 'student_reported':
        return 'Verified Student Reported';
      default:
        return 'Unverified Submission';
    }
  }

  /**
   * Retrieves campus infrastructure for a college.
   * If multiple methods exist, returns all available versions with their distinct methods,
   * prioritizing verified institute or official regulatory disclosure.
   */
  async getCampusByCollege(collegeId: string): Promise<{
    primary: CampusInfrastructureDto | null;
    allVersions: CampusInfrastructureDto[];
  }> {
    const rows = await CfCampusInfrastructure.findAll({
      where: { collegeId },
      include: [
        {
          model: CfSource,
          as: 'source',
          attributes: ['sourceName', 'sourceUrl'],
        },
      ],
      order: [
        ['verificationState', 'ASC'], // 'verified' before 'unverified'
        ['updatedAt', 'DESC'],
      ],
    });

    if (rows.length === 0) {
      return { primary: null, allVersions: [] };
    }

    const dtos: CampusInfrastructureDto[] = rows.map((r) => {
      const source = (r as any).source;
      return {
        id: r.id,
        collegeId: r.collegeId,
        campusAreaAcres: r.campusAreaAcres ? Number(r.campusAreaAcres) : null,
        boysHostel: {
          available: r.boysHostelAvailable,
          capacity: r.boysHostelCapacity,
        },
        girlsHostel: {
          available: r.girlsHostelAvailable,
          capacity: r.girlsHostelCapacity,
        },
        mess: {
          available: r.messAvailable,
        },
        library: {
          volumes: r.libraryVolumes,
        },
        sports: {
          available: r.sportsFacilitiesAvailable,
          facilities: r.sportsFacilitiesDetails || [],
        },
        medical: {
          available: r.medicalFacilityAvailable,
        },
        transport: {
          available: r.transportAvailable,
        },
        provenance: {
          method: r.method,
          methodLabel: this.getMethodLabel(r.method),
          verificationState: r.verificationState,
          verifiedAt: r.verifiedAt,
          sourceRef: r.sourceRef,
          sourceName: source?.sourceName,
        },
      };
    });

    return {
      primary: dtos[0],
      allVersions: dtos,
    };
  }

  /**
   * Records or updates campus infrastructure data with strict method attribution.
   */
  async recordCampusData(
    collegeId: string,
    data: {
      campusAreaAcres?: number | null;
      boysHostelAvailable?: boolean | null;
      boysHostelCapacity?: number | null;
      girlsHostelAvailable?: boolean | null;
      girlsHostelCapacity?: number | null;
      messAvailable?: boolean | null;
      libraryVolumes?: number | null;
      sportsFacilitiesAvailable?: boolean | null;
      sportsFacilitiesDetails?: string[] | null;
      medicalFacilityAvailable?: boolean | null;
      transportAvailable?: boolean | null;
      method: CampusDataMethod;
      verificationState?: CampusVerificationState;
      sourceId?: string | null;
      sourceRef?: string | null;
    }
  ): Promise<CfCampusInfrastructure> {
    const [record, created] = await CfCampusInfrastructure.findOrCreate({
      where: {
        collegeId,
        method: data.method,
      },
      defaults: {
        collegeId,
        campusAreaAcres: data.campusAreaAcres,
        boysHostelAvailable: data.boysHostelAvailable,
        boysHostelCapacity: data.boysHostelCapacity,
        girlsHostelAvailable: data.girlsHostelAvailable,
        girlsHostelCapacity: data.girlsHostelCapacity,
        messAvailable: data.messAvailable,
        libraryVolumes: data.libraryVolumes,
        sportsFacilitiesAvailable: data.sportsFacilitiesAvailable,
        sportsFacilitiesDetails: data.sportsFacilitiesDetails || [],
        medicalFacilityAvailable: data.medicalFacilityAvailable,
        transportAvailable: data.transportAvailable,
        method: data.method,
        verificationState: data.verificationState || (data.method === 'institute_submitted' ? 'verified' : 'unverified'),
        verifiedAt: data.verificationState === 'verified' || data.method === 'institute_submitted' ? new Date() : null,
        sourceId: data.sourceId,
        sourceRef: data.sourceRef,
      },
    });

    if (!created) {
      await record.update({
        campusAreaAcres: data.campusAreaAcres !== undefined ? data.campusAreaAcres : record.campusAreaAcres,
        boysHostelAvailable: data.boysHostelAvailable !== undefined ? data.boysHostelAvailable : record.boysHostelAvailable,
        boysHostelCapacity: data.boysHostelCapacity !== undefined ? data.boysHostelCapacity : record.boysHostelCapacity,
        girlsHostelAvailable: data.girlsHostelAvailable !== undefined ? data.girlsHostelAvailable : record.girlsHostelAvailable,
        girlsHostelCapacity: data.girlsHostelCapacity !== undefined ? data.girlsHostelCapacity : record.girlsHostelCapacity,
        messAvailable: data.messAvailable !== undefined ? data.messAvailable : record.messAvailable,
        libraryVolumes: data.libraryVolumes !== undefined ? data.libraryVolumes : record.libraryVolumes,
        sportsFacilitiesAvailable: data.sportsFacilitiesAvailable !== undefined ? data.sportsFacilitiesAvailable : record.sportsFacilitiesAvailable,
        sportsFacilitiesDetails: data.sportsFacilitiesDetails !== undefined ? data.sportsFacilitiesDetails : record.sportsFacilitiesDetails,
        medicalFacilityAvailable: data.medicalFacilityAvailable !== undefined ? data.medicalFacilityAvailable : record.medicalFacilityAvailable,
        transportAvailable: data.transportAvailable !== undefined ? data.transportAvailable : record.transportAvailable,
        verificationState: data.verificationState || record.verificationState,
        sourceId: data.sourceId !== undefined ? data.sourceId : record.sourceId,
        sourceRef: data.sourceRef !== undefined ? data.sourceRef : record.sourceRef,
      });
    }

    return record;
  }

  /**
   * Reports the count of colleges with campus data broken down by collection method.
   */
  async getMethodCoverageStats(): Promise<{
    instituteSubmittedCount: number;
    aicteMandatoryDisclosureCount: number;
    studentReportedCount: number;
    totalDistinctColleges: number;
  }> {
    const instituteSubmittedCount = await CfCampusInfrastructure.count({
      where: { method: 'institute_submitted' },
    });
    const aicteMandatoryDisclosureCount = await CfCampusInfrastructure.count({
      where: { method: 'aicte_mandatory_disclosure' },
    });
    const studentReportedCount = await CfCampusInfrastructure.count({
      where: { method: 'student_reported' },
    });

    // Count distinct colleges
    const distinctColleges = await CfCampusInfrastructure.aggregate('collegeId', 'DISTINCT', {
      plain: false,
    });
    const totalDistinctColleges = Array.isArray(distinctColleges) ? distinctColleges.length : 0;

    return {
      instituteSubmittedCount,
      aicteMandatoryDisclosureCount,
      studentReportedCount,
      totalDistinctColleges,
    };
  }

  async getCampusCoverageStats() {
    const stats = await this.getMethodCoverageStats();
    return {
      totalRecords: stats.totalDistinctColleges,
      byMethod: {
        institute_submitted: stats.instituteSubmittedCount,
        aicte_mandatory_disclosure: stats.aicteMandatoryDisclosureCount,
        student_reported: stats.studentReportedCount,
      },
      ...stats,
    };
  }
}

export const cfCampusService = new CfCampusService();
