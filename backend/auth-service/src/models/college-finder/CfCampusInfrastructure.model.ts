import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type CampusDataMethod = 'institute_submitted' | 'aicte_mandatory_disclosure' | 'student_reported';
export type CampusVerificationState = 'verified' | 'unverified' | 'flagged';

export interface CfCampusInfrastructureAttributes {
  id: string;
  collegeId: string;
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
  verificationState: CampusVerificationState;
  verifiedAt?: Date | null;
  sourceId?: string | null;
  sourceRef?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfCampusInfrastructureCreationAttributes = Optional<
  CfCampusInfrastructureAttributes,
  | 'id'
  | 'campusAreaAcres'
  | 'boysHostelAvailable'
  | 'boysHostelCapacity'
  | 'girlsHostelAvailable'
  | 'girlsHostelCapacity'
  | 'messAvailable'
  | 'libraryVolumes'
  | 'sportsFacilitiesAvailable'
  | 'sportsFacilitiesDetails'
  | 'medicalFacilityAvailable'
  | 'transportAvailable'
  | 'verificationState'
  | 'verifiedAt'
  | 'sourceId'
  | 'sourceRef'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfCampusInfrastructure
  extends Model<CfCampusInfrastructureAttributes, CfCampusInfrastructureCreationAttributes>
  implements CfCampusInfrastructureAttributes
{
  declare id: string;
  declare collegeId: string;
  declare campusAreaAcres: number | null;
  declare boysHostelAvailable: boolean | null;
  declare boysHostelCapacity: number | null;
  declare girlsHostelAvailable: boolean | null;
  declare girlsHostelCapacity: number | null;
  declare messAvailable: boolean | null;
  declare libraryVolumes: number | null;
  declare sportsFacilitiesAvailable: boolean | null;
  declare sportsFacilitiesDetails: string[] | null;
  declare medicalFacilityAvailable: boolean | null;
  declare transportAvailable: boolean | null;
  declare method: CampusDataMethod;
  declare verificationState: CampusVerificationState;
  declare verifiedAt: Date | null;
  declare sourceId: string | null;
  declare sourceRef: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCampusInfrastructure.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
    },
    campusAreaAcres: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: true,
      field: 'campus_area_acres',
    },
    boysHostelAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'boys_hostel_available',
    },
    boysHostelCapacity: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'boys_hostel_capacity',
    },
    girlsHostelAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'girls_hostel_available',
    },
    girlsHostelCapacity: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'girls_hostel_capacity',
    },
    messAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'mess_available',
    },
    libraryVolumes: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'library_volumes',
    },
    sportsFacilitiesAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'sports_facilities_available',
    },
    sportsFacilitiesDetails: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      field: 'sports_facilities_details',
    },
    medicalFacilityAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'medical_facility_available',
    },
    transportAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'transport_available',
    },
    method: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    verificationState: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'unverified',
      field: 'verification_state',
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'verified_at',
    },
    sourceId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'source_id',
    },
    sourceRef: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'source_ref',
    },
  },
  {
    sequelize,
    tableName: 'cf_campus_infrastructure',
    timestamps: true,
    underscored: true,
  }
);
