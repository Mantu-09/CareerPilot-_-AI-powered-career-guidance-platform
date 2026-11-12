import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfCutoffModelParamAttributes {
  id: string;
  modelVersion: string;
  collegeId: string;
  programNameRaw: string;
  examCode: string;
  quota: string;
  seatType: string;
  genderPool: string;
  round: string;
  dataPointsCount: number;
  yearMin: number;
  yearMax: number;
  muLog: number;
  sigmaLog: number;
  trendLog: number;
  isShrunk: boolean;
  confidenceScore: number;
  confidenceLevel: string;
  lastYearClosingRank: number | null;
  intakeSeats: number | null;
  varianceInflationFactor: number | null;
  calibrationChecksum: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfCutoffModelParamCreationAttributes = Optional<
  CfCutoffModelParamAttributes,
  'id' | 'isShrunk' | 'lastYearClosingRank' | 'intakeSeats' | 'varianceInflationFactor' | 'calibrationChecksum' | 'createdAt' | 'updatedAt'
>;

export class CfCutoffModelParam
  extends Model<CfCutoffModelParamAttributes, CfCutoffModelParamCreationAttributes>
  implements CfCutoffModelParamAttributes {
  declare id: string;
  declare modelVersion: string;
  declare collegeId: string;
  declare programNameRaw: string;
  declare examCode: string;
  declare quota: string;
  declare seatType: string;
  declare genderPool: string;
  declare round: string;
  declare dataPointsCount: number;
  declare yearMin: number;
  declare yearMax: number;
  declare muLog: number;
  declare sigmaLog: number;
  declare trendLog: number;
  declare isShrunk: boolean;
  declare confidenceScore: number;
  declare confidenceLevel: string;
  declare lastYearClosingRank: number | null;
  declare intakeSeats: number | null;
  declare varianceInflationFactor: number | null;
  declare calibrationChecksum: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCutoffModelParam.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    modelVersion: { type: DataTypes.STRING(50), allowNull: false, field: 'model_version' },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
      field: 'college_id',
    },
    programNameRaw: { type: DataTypes.STRING(500), allowNull: false, field: 'program_name_raw' },
    examCode: { type: DataTypes.STRING(50), allowNull: false, field: 'exam_code' },
    quota: { type: DataTypes.STRING(100), allowNull: false, field: 'quota' },
    seatType: { type: DataTypes.STRING(100), allowNull: false, field: 'seat_type' },
    genderPool: { type: DataTypes.STRING(100), allowNull: false, field: 'gender_pool' },
    round: { type: DataTypes.STRING(30), allowNull: false, field: 'round' },
    dataPointsCount: { type: DataTypes.INTEGER, allowNull: false, field: 'data_points_count' },
    yearMin: { type: DataTypes.INTEGER, allowNull: false, field: 'year_min' },
    yearMax: { type: DataTypes.INTEGER, allowNull: false, field: 'year_max' },
    muLog: { type: DataTypes.DOUBLE, allowNull: false, field: 'mu_log' },
    sigmaLog: { type: DataTypes.DOUBLE, allowNull: false, field: 'sigma_log' },
    trendLog: { type: DataTypes.DOUBLE, allowNull: false, field: 'trend_log' },
    isShrunk: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_shrunk' },
    confidenceScore: { type: DataTypes.DOUBLE, allowNull: false, field: 'confidence_score' },
    confidenceLevel: { type: DataTypes.STRING(30), allowNull: false, field: 'confidence_level' },
    lastYearClosingRank: { type: DataTypes.INTEGER, allowNull: true, field: 'last_year_closing_rank' },
    intakeSeats: { type: DataTypes.INTEGER, allowNull: true, field: 'intake_seats' },
    varianceInflationFactor: { type: DataTypes.DOUBLE, allowNull: true, field: 'variance_inflation_factor' },
    calibrationChecksum: { type: DataTypes.STRING(64), allowNull: true, field: 'calibration_checksum' },
  },
  {
    sequelize,
    tableName: 'cf_cutoff_model_params',
    timestamps: true,
    underscored: true,
  },
);
