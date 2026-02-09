import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Board/University: CBSE, ICSE, State Boards, Universities
export interface BoardAttributes {
  id: string;
  name: string;
  slug: string;
  shortName: string;
  type: 'school_board' | 'state_board' | 'university' | 'exam_authority';
  state?: string;
  description?: string;
  website?: string;
  logo?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface BoardCreationAttributes extends Optional<BoardAttributes, 'id' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class Board extends Model<BoardAttributes, BoardCreationAttributes> implements BoardAttributes {
  public id!: string;
  public name!: string;
  public slug!: string;
  public shortName!: string;
  public type!: 'school_board' | 'state_board' | 'university' | 'exam_authority';
  public state?: string;
  public description?: string;
  public website?: string;
  public logo?: string;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Board.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
    },
    shortName: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('school_board', 'state_board', 'university', 'exam_authority'),
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    logo: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'boards',
    timestamps: true,
  }
);

export default Board;
