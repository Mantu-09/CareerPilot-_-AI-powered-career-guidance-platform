import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type CfCorrectionStatus = 'pending' | 'in_review' | 'resolved' | 'rejected';

export interface CfCorrectionRequestAttributes {
  id: string;
  collegeId: string | null;
  entityType: string;
  entityId: string | null;
  reporterName: string;
  reporterEmail: string;
  reporterRole: string;
  subject: string;
  description: string;
  evidenceUrl: string | null;
  status: CfCorrectionStatus;
  adminNotes: string | null;
  responseSlaHours: number;
  slaDueAt: Date | null;
  resolvedAt: Date | null;
  resolvedBy: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfCorrectionRequestCreationAttributes = Optional<
  CfCorrectionRequestAttributes,
  | 'id'
  | 'collegeId'
  | 'entityId'
  | 'reporterRole'
  | 'evidenceUrl'
  | 'status'
  | 'adminNotes'
  | 'responseSlaHours'
  | 'slaDueAt'
  | 'resolvedAt'
  | 'resolvedBy'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfCorrectionRequest
  extends Model<CfCorrectionRequestAttributes, CfCorrectionRequestCreationAttributes>
  implements CfCorrectionRequestAttributes
{
  declare id: string;
  declare collegeId: string | null;
  declare entityType: string;
  declare entityId: string | null;
  declare reporterName: string;
  declare reporterEmail: string;
  declare reporterRole: string;
  declare subject: string;
  declare description: string;
  declare evidenceUrl: string | null;
  declare status: CfCorrectionStatus;
  declare adminNotes: string | null;
  declare responseSlaHours: number;
  declare slaDueAt: Date | null;
  declare resolvedAt: Date | null;
  declare resolvedBy: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCorrectionRequest.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'college_id',
    },
    entityType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'entity_type',
    },
    entityId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'entity_id',
    },
    reporterName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'reporter_name',
    },
    reporterEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'reporter_email',
    },
    reporterRole: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'student',
      field: 'reporter_role',
    },
    subject: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    evidenceUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'evidence_url',
    },
    status: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'pending',
    },
    adminNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'admin_notes',
    },
    responseSlaHours: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 48,
      field: 'response_sla_hours',
    },
    slaDueAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'sla_due_at',
    },
    resolvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'resolved_at',
    },
    resolvedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'resolved_by',
    },
  },
  {
    sequelize,
    tableName: 'cf_correction_requests',
    underscored: true,
    timestamps: true,
  }
);

export default CfCorrectionRequest;
