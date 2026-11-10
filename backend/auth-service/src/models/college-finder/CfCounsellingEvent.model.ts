/**
 * College Finder — Counselling Events Model (Phase 1)
 *
 * Records important dates per counselling round:
 * registration, choice_filling, allotment, reporting, last_date.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type CfEventType =
  | 'registration'
  | 'choice_filling'
  | 'allotment'
  | 'reporting'
  | 'last_date';

export const CF_EVENT_TYPES: CfEventType[] = [
  'registration',
  'choice_filling',
  'allotment',
  'reporting',
  'last_date',
];

interface CfCounsellingEventAttributes {
  id: string;
  examCode: string;
  year: number;
  round: number | null;
  eventType: CfEventType;
  startsAt: Date | null;
  endsAt: Date | null;
  sourceId: string | null;
  url: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type CfCounsellingEventCreationAttributes = Optional<
  CfCounsellingEventAttributes,
  'id' | 'round' | 'startsAt' | 'endsAt' | 'sourceId' | 'url'
>;

export class CfCounsellingEvent
  extends Model<CfCounsellingEventAttributes, CfCounsellingEventCreationAttributes>
  implements CfCounsellingEventAttributes
{
  declare id: string;
  declare examCode: string;
  declare year: number;
  declare round: number | null;
  declare eventType: CfEventType;
  declare startsAt: Date | null;
  declare endsAt: Date | null;
  declare sourceId: string | null;
  declare url: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCounsellingEvent.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    examCode: { type: DataTypes.STRING(50), allowNull: false },
    year: { type: DataTypes.INTEGER, allowNull: false },
    round: { type: DataTypes.INTEGER, allowNull: true },
    eventType: {
      type: DataTypes.STRING(30), allowNull: false,
      validate: { isIn: [CF_EVENT_TYPES] },
    },
    startsAt: { type: DataTypes.DATE, allowNull: true },
    endsAt: { type: DataTypes.DATE, allowNull: true },
    sourceId: {
      type: DataTypes.UUID, allowNull: true,
      references: { model: 'cf_sources', key: 'id' },
      onDelete: 'SET NULL',
    },
    url: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    tableName: 'cf_counselling_events',
    indexes: [
      {
        fields: ['exam_code', 'year', 'round', 'event_type'],
        name: 'idx_cf_counselling_events_key',
      },
      { fields: ['year'], name: 'idx_cf_counselling_events_year' },
    ],
  },
);
