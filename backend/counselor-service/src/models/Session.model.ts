import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface SessionAttributes {
  id: string;
  appointmentId: string;
  counselorId: string;
  clientId: string;
  sessionNumber: number;
  title: string;
  type: 'initial' | 'regular' | 'crisis' | 'assessment' | 'follow_up' | 'termination';
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  startTime: Date;
  endTime?: Date;
  actualDuration?: number;
  plannedDuration: number;
  objectives: string[];
  topics: string[];
  techniques: string[];
  interventions: string[];
  clientMood?: string;
  clientProgress: 'regression' | 'no_change' | 'slight_improvement' | 'significant_improvement' | 'goal_achieved';
  sessionNotes?: string;
  privateNotes?: string;
  homework?: string[];
  goalsAddressed: string[];
  goalsProgress: object;
  riskAssessment?: object;
  referrals?: string[];
  nextSessionPlan?: string;
  attachments?: string[];
  recordings?: string[];
  transcriptAvailable: boolean;
  billingStatus: 'pending' | 'billed' | 'paid' | 'waived';
  createdAt?: Date;
  updatedAt?: Date;
}

interface SessionCreationAttributes extends Optional<SessionAttributes, 'id' | 'sessionNumber' | 'transcriptAvailable' | 'billingStatus'> {}

class Session extends Model<SessionAttributes, SessionCreationAttributes> implements SessionAttributes {
  public id!: string;
  public appointmentId!: string;
  public counselorId!: string;
  public clientId!: string;
  public sessionNumber!: number;
  public title!: string;
  public type!: 'initial' | 'regular' | 'crisis' | 'assessment' | 'follow_up' | 'termination';
  public status!: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  public startTime!: Date;
  public endTime?: Date;
  public actualDuration?: number;
  public plannedDuration!: number;
  public objectives!: string[];
  public topics!: string[];
  public techniques!: string[];
  public interventions!: string[];
  public clientMood?: string;
  public clientProgress!: 'regression' | 'no_change' | 'slight_improvement' | 'significant_improvement' | 'goal_achieved';
  public sessionNotes?: string;
  public privateNotes?: string;
  public homework?: string[];
  public goalsAddressed!: string[];
  public goalsProgress!: object;
  public riskAssessment?: object;
  public referrals?: string[];
  public nextSessionPlan?: string;
  public attachments?: string[];
  public recordings?: string[];
  public transcriptAvailable!: boolean;
  public billingStatus!: 'pending' | 'billed' | 'paid' | 'waived';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Session.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    appointmentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    counselorId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    clientId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    sessionNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('initial', 'regular', 'crisis', 'assessment', 'follow_up', 'termination'),
      allowNull: false,
      defaultValue: 'regular',
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'in_progress', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'scheduled',
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    endTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    actualDuration: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    plannedDuration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 60,
    },
    objectives: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    topics: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    techniques: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    interventions: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    clientMood: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    clientProgress: {
      type: DataTypes.ENUM('regression', 'no_change', 'slight_improvement', 'significant_improvement', 'goal_achieved'),
      allowNull: false,
      defaultValue: 'no_change',
    },
    sessionNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    privateNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    homework: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    goalsAddressed: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    goalsProgress: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {},
    },
    riskAssessment: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    referrals: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    nextSessionPlan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    recordings: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    transcriptAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    billingStatus: {
      type: DataTypes.ENUM('pending', 'billed', 'paid', 'waived'),
      allowNull: false,
      defaultValue: 'pending',
    },
  },
  {
    sequelize,
    tableName: 'sessions',
    modelName: 'Session',
  }
);

export default Session;
