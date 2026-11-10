import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfCounsellingAlertSubscriptionAttributes {
  id: string;
  userId: string;
  counsellingEventId: string;
  examCode: string;
  channel: 'email' | 'web_push' | 'both';
  alertOffset: '3_days' | '1_day' | '3_hours';
  scheduledFor: Date;
  isDelivered: boolean;
  deliveredAt?: Date | null;
  dpdpConsent: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfCounsellingAlertSubscriptionCreationAttributes = Optional<
  CfCounsellingAlertSubscriptionAttributes,
  | 'id'
  | 'channel'
  | 'isDelivered'
  | 'deliveredAt'
  | 'dpdpConsent'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfCounsellingAlertSubscription
  extends Model<CfCounsellingAlertSubscriptionAttributes, CfCounsellingAlertSubscriptionCreationAttributes>
  implements CfCounsellingAlertSubscriptionAttributes
{
  declare id: string;
  declare userId: string;
  declare counsellingEventId: string;
  declare examCode: string;
  declare channel: 'email' | 'web_push' | 'both';
  declare alertOffset: '3_days' | '1_day' | '3_hours';
  declare scheduledFor: Date;
  declare isDelivered: boolean;
  declare deliveredAt: Date | null;
  declare dpdpConsent: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCounsellingAlertSubscription.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    counsellingEventId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'counselling_event_id',
      references: { model: 'cf_counselling_events', key: 'id' },
      onDelete: 'CASCADE',
    },
    examCode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'exam_code',
    },
    channel: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'email',
    },
    alertOffset: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'alert_offset',
    },
    scheduledFor: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'scheduled_for',
    },
    isDelivered: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_delivered',
    },
    deliveredAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'delivered_at',
    },
    dpdpConsent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'dpdp_consent',
    },
  },
  {
    sequelize,
    tableName: 'cf_counselling_alert_subscriptions',
    underscored: true,
    indexes: [
      {
        fields: ['user_id', 'counselling_event_id', 'alert_offset'],
        name: 'idx_cf_alert_subs_user_event',
      },
      {
        fields: ['scheduled_for', 'is_delivered'],
        name: 'idx_cf_alert_subs_schedule',
      },
    ],
  },
);
