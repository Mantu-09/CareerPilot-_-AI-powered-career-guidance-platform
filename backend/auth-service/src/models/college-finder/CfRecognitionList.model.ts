/**
 * CfRecognitionList — Phase 1 (Task 2)
 *
 * Tracks UGC/AICTE recognition alert lists (fake universities,
 * unapproved institutes, de-recognised bodies). Additive; no existing
 * columns are modified. All provenance columns nullable per O-1.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';
import { CfVerifiedStatus, CF_VERIFIED_STATUSES } from './constants';

export type CfRecognitionListType =
  | 'fake_university'
  | 'unapproved_institute'
  | 'derecognised';

export const CF_RECOGNITION_LIST_TYPES: CfRecognitionListType[] = [
  'fake_university',
  'unapproved_institute',
  'derecognised',
];

interface CfRecognitionListAttributes {
  id: string;
  listType: CfRecognitionListType;
  nameInList: string;
  state: string | null;
  listSourceId: string | null;
  listedOn: Date | null;
  matchedCollegeId: string | null;
  matchConfidence: number | null;
  // provenance
  sourceId: string | null;
  retrievedAt: Date | null;
  verifiedStatus: CfVerifiedStatus | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfRecognitionListCreationAttributes = Optional<
  CfRecognitionListAttributes,
  | 'id'
  | 'state'
  | 'listSourceId'
  | 'listedOn'
  | 'matchedCollegeId'
  | 'matchConfidence'
  | 'sourceId'
  | 'retrievedAt'
  | 'verifiedStatus'
>;

export class CfRecognitionList
  extends Model<CfRecognitionListAttributes, CfRecognitionListCreationAttributes>
  implements CfRecognitionListAttributes
{
  declare id: string;
  declare listType: CfRecognitionListType;
  declare nameInList: string;
  declare state: string | null;
  declare listSourceId: string | null;
  declare listedOn: Date | null;
  declare matchedCollegeId: string | null;
  declare matchConfidence: number | null;
  declare sourceId: string | null;
  declare retrievedAt: Date | null;
  declare verifiedStatus: CfVerifiedStatus | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfRecognitionList.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    listType: {
      type: DataTypes.STRING(30),
      allowNull: false,
      validate: { isIn: [CF_RECOGNITION_LIST_TYPES as string[]] },
    },
    nameInList: { type: DataTypes.TEXT, allowNull: false },
    state: { type: DataTypes.STRING(100), allowNull: true },
    listSourceId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'SET NULL',
    },
    listedOn: { type: DataTypes.DATEONLY, allowNull: true },
    matchedCollegeId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'SET NULL',
    },
    matchConfidence: { type: DataTypes.DECIMAL(4, 3), allowNull: true },
    // provenance
    sourceId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'SET NULL',
    },
    retrievedAt: { type: DataTypes.DATE, allowNull: true },
    verifiedStatus: {
      type: DataTypes.STRING(20),
      allowNull: true,
      validate: { isIn: [CF_VERIFIED_STATUSES as unknown as string[]] },
    },
  },
  { sequelize, tableName: 'cf_recognition_lists' },
);
