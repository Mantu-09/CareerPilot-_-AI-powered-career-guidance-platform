import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ClientNoteAttributes {
  id: string;
  counselorId: string;
  clientId: string;
  sessionId?: string;
  appointmentId?: string;
  type: 'general' | 'session' | 'progress' | 'treatment_plan' | 'assessment' | 'intake' | 'termination' | 'crisis';
  title: string;
  content: string;
  format: 'soap' | 'dap' | 'birp' | 'girp' | 'narrative' | 'structured';
  structuredData?: {
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
    data?: string;
    intervention?: string;
    response?: string;
    goals?: string;
    behavior?: string;
  };
  tags: string[];
  mood?: string;
  riskLevel?: 'none' | 'low' | 'moderate' | 'high' | 'critical';
  riskFactors?: string[];
  protectiveFactors?: string[];
  diagnoses?: string[];
  medications?: string[];
  interventionsUsed?: string[];
  homeworkAssigned?: string[];
  homeworkCompleted?: string[];
  goalsProgress?: object;
  attachments?: string[];
  isConfidential: boolean;
  isLocked: boolean;
  lockedAt?: Date;
  lockedBy?: string;
  sharedWith?: string[];
  signedAt?: Date;
  signedBy?: string;
  coSignedAt?: Date;
  coSignedBy?: string;
  nextSessionFocus?: string;
  billingCode?: string;
  status: 'draft' | 'final' | 'amended' | 'archived';
  amendmentReason?: string;
  amendedAt?: Date;
  previousVersionId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ClientNoteCreationAttributes extends Optional<ClientNoteAttributes, 'id' | 'isConfidential' | 'isLocked' | 'status'> {}

class ClientNote extends Model<ClientNoteAttributes, ClientNoteCreationAttributes> implements ClientNoteAttributes {
  public id!: string;
  public counselorId!: string;
  public clientId!: string;
  public sessionId?: string;
  public appointmentId?: string;
  public type!: 'general' | 'session' | 'progress' | 'treatment_plan' | 'assessment' | 'intake' | 'termination' | 'crisis';
  public title!: string;
  public content!: string;
  public format!: 'soap' | 'dap' | 'birp' | 'girp' | 'narrative' | 'structured';
  public structuredData?: {
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
    data?: string;
    intervention?: string;
    response?: string;
    goals?: string;
    behavior?: string;
  };
  public tags!: string[];
  public mood?: string;
  public riskLevel?: 'none' | 'low' | 'moderate' | 'high' | 'critical';
  public riskFactors?: string[];
  public protectiveFactors?: string[];
  public diagnoses?: string[];
  public medications?: string[];
  public interventionsUsed?: string[];
  public homeworkAssigned?: string[];
  public homeworkCompleted?: string[];
  public goalsProgress?: object;
  public attachments?: string[];
  public isConfidential!: boolean;
  public isLocked!: boolean;
  public lockedAt?: Date;
  public lockedBy?: string;
  public sharedWith?: string[];
  public signedAt?: Date;
  public signedBy?: string;
  public coSignedAt?: Date;
  public coSignedBy?: string;
  public nextSessionFocus?: string;
  public billingCode?: string;
  public status!: 'draft' | 'final' | 'amended' | 'archived';
  public amendmentReason?: string;
  public amendedAt?: Date;
  public previousVersionId?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

ClientNote.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    counselorId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    clientId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    sessionId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    appointmentId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('general', 'session', 'progress', 'treatment_plan', 'assessment', 'intake', 'termination', 'crisis'),
      allowNull: false,
      defaultValue: 'general',
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    format: {
      type: DataTypes.ENUM('soap', 'dap', 'birp', 'girp', 'narrative', 'structured'),
      allowNull: false,
      defaultValue: 'narrative',
    },
    structuredData: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    mood: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    riskLevel: {
      type: DataTypes.ENUM('none', 'low', 'moderate', 'high', 'critical'),
      allowNull: true,
    },
    riskFactors: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    protectiveFactors: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    diagnoses: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    medications: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    interventionsUsed: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    homeworkAssigned: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    homeworkCompleted: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    goalsProgress: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    isConfidential: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    isLocked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    lockedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    lockedBy: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    sharedWith: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    signedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    signedBy: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    coSignedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    coSignedBy: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    nextSessionFocus: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    billingCode: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('draft', 'final', 'amended', 'archived'),
      allowNull: false,
      defaultValue: 'draft',
    },
    amendmentReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    amendedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    previousVersionId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'client_notes',
    modelName: 'ClientNote',
  }
);

export default ClientNote;
