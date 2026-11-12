import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import {
  CfInstitutionCategory, CfCollegeStatus, CfStreamsSource,
  CF_INSTITUTION_CATEGORIES, CF_COLLEGE_STATUSES, CF_STREAMS_SOURCES,
} from './constants';

interface CfCollegeAttributes {
  id: string;
  aisheCode: string | null;
  slug: string;
  name: string;
  nameNormalized: string;
  state: string;
  district: string;
  city: string | null;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  yearEstablished: number | null;
  institutionCategory: CfInstitutionCategory;
  collegeType: string | null;
  management: string | null;
  affiliatedUniversityName: string | null;
  affiliatedUniversityType: string | null;
  websiteUrl: string | null;
  streams: string[];
  streamsSource: CfStreamsSource | null;
  aicteId: string | null;
  aicteApproved: boolean | null;
  aicteApprovalYear: number | null;
  ugcRecognised: boolean | null;
  latestNirfRank: number | null;
  latestNirfBand: string | null;
  latestNirfYear: number | null;
  isNirfRanked: boolean;
  dataCompletenessScore: number;
  isFixture?: boolean;
  status: CfCollegeStatus;
  duplicateOfId?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfCollegeCreationAttributes = Optional<CfCollegeAttributes,
  'id' | 'aisheCode' | 'city' | 'pincode' | 'latitude' | 'longitude' |
  'yearEstablished' | 'institutionCategory' | 'collegeType' | 'management' |
  'affiliatedUniversityName' | 'affiliatedUniversityType' | 'websiteUrl' |
  'streams' | 'streamsSource' | 'aicteId' | 'aicteApproved' | 'aicteApprovalYear' |
  'ugcRecognised' | 'latestNirfRank' | 'latestNirfBand' | 'latestNirfYear' |
  'isNirfRanked' | 'dataCompletenessScore' | 'isFixture' | 'status' | 'duplicateOfId'
>;

export class CfCollege extends Model<CfCollegeAttributes, CfCollegeCreationAttributes> implements CfCollegeAttributes {
  declare id: string;
  declare aisheCode: string | null;
  declare slug: string;
  declare name: string;
  declare nameNormalized: string;
  declare state: string;
  declare district: string;
  declare city: string | null;
  declare pincode: string | null;
  declare latitude: number | null;
  declare longitude: number | null;
  declare yearEstablished: number | null;
  declare institutionCategory: CfInstitutionCategory;
  declare collegeType: string | null;
  declare management: string | null;
  declare affiliatedUniversityName: string | null;
  declare affiliatedUniversityType: string | null;
  declare websiteUrl: string | null;
  declare streams: string[];
  declare streamsSource: CfStreamsSource | null;
  declare aicteId: string | null;
  declare aicteApproved: boolean | null;
  declare aicteApprovalYear: number | null;
  declare ugcRecognised: boolean | null;
  declare latestNirfRank: number | null;
  declare latestNirfBand: string | null;
  declare latestNirfYear: number | null;
  declare isNirfRanked: boolean;
  declare dataCompletenessScore: number;
  declare isFixture: boolean;
  declare status: CfCollegeStatus;
  declare duplicateOfId: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCollege.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    aisheCode: { type: DataTypes.STRING(50), allowNull: true, unique: true },
    slug: { type: DataTypes.STRING(500), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(500), allowNull: false },
    nameNormalized: { type: DataTypes.STRING(500), allowNull: false },
    state: { type: DataTypes.STRING(100), allowNull: false },
    district: { type: DataTypes.STRING(100), allowNull: false },
    city: { type: DataTypes.STRING(100), allowNull: true },
    pincode: { type: DataTypes.STRING(10), allowNull: true },
    latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    yearEstablished: { type: DataTypes.INTEGER, allowNull: true },
    institutionCategory: {
      type: DataTypes.STRING(30), allowNull: false, defaultValue: 'college',
      validate: { isIn: [CF_INSTITUTION_CATEGORIES as unknown as string[]] },
    },
    collegeType: { type: DataTypes.STRING(100), allowNull: true },
    management: { type: DataTypes.STRING(100), allowNull: true },
    affiliatedUniversityName: { type: DataTypes.STRING(500), allowNull: true },
    affiliatedUniversityType: { type: DataTypes.STRING(100), allowNull: true },
    websiteUrl: { type: DataTypes.STRING(500), allowNull: true, validate: { isUrl: true } },
    streams: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [] },
    streamsSource: {
      type: DataTypes.STRING(30), allowNull: true,
      validate: { isIn: [CF_STREAMS_SOURCES as unknown as string[]] },
    },
    aicteId: { type: DataTypes.STRING(50), allowNull: true },
    aicteApproved: { type: DataTypes.BOOLEAN, allowNull: true },
    aicteApprovalYear: { type: DataTypes.INTEGER, allowNull: true },
    ugcRecognised: { type: DataTypes.BOOLEAN, allowNull: true },
    latestNirfRank: { type: DataTypes.INTEGER, allowNull: true },
    latestNirfBand: { type: DataTypes.STRING(20), allowNull: true },
    latestNirfYear: { type: DataTypes.INTEGER, allowNull: true },
    isNirfRanked: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    dataCompletenessScore: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 0 },
    isFixture: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_fixture' },
    status: {
      type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active',
      validate: { isIn: [CF_COLLEGE_STATUSES as unknown as string[]] },
    },
    duplicateOfId: {
      type: DataTypes.UUID, allowNull: true, field: 'duplicate_of_id',
    },
  },
  { sequelize, tableName: 'cf_colleges' },
);
