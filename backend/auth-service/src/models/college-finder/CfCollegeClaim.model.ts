import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfCollegeClaimAttributes {
  id: string;
  collegeId: string;
  submitterName: string;
  submitterEmail: string;
  submitterDesignation: string;
  submitterPhone?: string | null;
  officialDomain: string;
  eoaDocumentUrl: string;
  eoaDocHash: string;
  academicYear: string;
  extractedData?: Record<string, any> | null;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  verifiedBy?: string | null;
  verifiedAt?: Date | null;
  rejectionReason?: string | null;
  provenanceLabel: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfCollegeClaimCreationAttributes = Optional<
  CfCollegeClaimAttributes,
  | 'id'
  | 'submitterPhone'
  | 'extractedData'
  | 'verificationStatus'
  | 'verifiedBy'
  | 'verifiedAt'
  | 'rejectionReason'
  | 'provenanceLabel'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfCollegeClaim
  extends Model<CfCollegeClaimAttributes, CfCollegeClaimCreationAttributes>
  implements CfCollegeClaimAttributes
{
  declare id: string;
  declare collegeId: string;
  declare submitterName: string;
  declare submitterEmail: string;
  declare submitterDesignation: string;
  declare submitterPhone: string | null;
  declare officialDomain: string;
  declare eoaDocumentUrl: string;
  declare eoaDocHash: string;
  declare academicYear: string;
  declare extractedData: Record<string, any> | null;
  declare verificationStatus: 'pending' | 'approved' | 'rejected';
  declare verifiedBy: string | null;
  declare verifiedAt: Date | null;
  declare rejectionReason: string | null;
  declare provenanceLabel: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCollegeClaim.init(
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
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    submitterName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'submitter_name',
    },
    submitterEmail: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'submitter_email',
    },
    submitterDesignation: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'submitter_designation',
    },
    submitterPhone: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'submitter_phone',
    },
    officialDomain: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'official_domain',
    },
    eoaDocumentUrl: {
      type: DataTypes.STRING(1000),
      allowNull: false,
      field: 'eoa_document_url',
    },
    eoaDocHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'eoa_doc_hash',
    },
    academicYear: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'academic_year',
    },
    extractedData: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'extracted_data',
    },
    verificationStatus: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'pending',
      field: 'verification_status',
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'verified_by',
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'verified_at',
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'rejection_reason',
    },
    provenanceLabel: {
      type: DataTypes.STRING(150),
      allowNull: false,
      defaultValue: 'institute-submitted, matched to AICTE letter',
      field: 'provenance_label',
    },
  },
  {
    sequelize,
    tableName: 'cf_college_claims',
    underscored: true,
    indexes: [
      {
        fields: ['college_id'],
        name: 'idx_cf_claims_college',
      },
      {
        fields: ['verification_status'],
        name: 'idx_cf_claims_status',
      },
      {
        fields: ['official_domain'],
        name: 'idx_cf_claims_domain',
      },
    ],
  },
);
