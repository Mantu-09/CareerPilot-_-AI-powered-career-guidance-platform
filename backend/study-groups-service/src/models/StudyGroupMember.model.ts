import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import StudyGroup from './StudyGroup.model';

export class StudyGroupMember extends Model {
  public id!: string;
  public groupId!: string;
  public userId!: string;
  public userName!: string;
  public attemptId!: string | null;
  public score!: number | null;
  public rank!: number | null;
  public status!: string;
  public readonly joinedAt!: Date;
}

StudyGroupMember.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    groupId: { type: DataTypes.UUID, allowNull: false, field: 'group_id' },
    userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
    userName: { type: DataTypes.STRING(100), allowNull: true, field: 'user_name' },
    attemptId: { type: DataTypes.UUID, allowNull: true, field: 'attempt_id' },
    score: { type: DataTypes.FLOAT, allowNull: true },
    rank: { type: DataTypes.INTEGER, allowNull: true },
    status: { type: DataTypes.STRING(20), defaultValue: 'joined' },
    joinedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'joined_at' },
  },
  {
    sequelize,
    tableName: 'study_group_members',
    timestamps: false,
    underscored: true,
    indexes: [{ unique: true, fields: ['group_id', 'user_id'] }],
  }
);

StudyGroup.hasMany(StudyGroupMember, { foreignKey: 'groupId', as: 'members' });
StudyGroupMember.belongsTo(StudyGroup, { foreignKey: 'groupId', as: 'group' });

export default StudyGroupMember;
