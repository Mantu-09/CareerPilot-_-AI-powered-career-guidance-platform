import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface PaperQuestionAttributes {
  id: string;
  paperId: string;
  questionNumber: number;
  questionTextEn: string;
  questionTextHi?: string;
  optionAEn: string;
  optionBEn: string;
  optionCEn: string;
  optionDEn: string;
  optionAHi?: string;
  optionBHi?: string;
  optionCHi?: string;
  optionDHi?: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanationEn?: string;
  explanationHi?: string;
  marks: number;
  negativeMarks: number;
  section?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PaperQuestionCreationAttributes
  extends Optional<PaperQuestionAttributes, 'id' | 'marks' | 'negativeMarks' | 'createdAt' | 'updatedAt'> {}

export class PaperQuestion
  extends Model<PaperQuestionAttributes, PaperQuestionCreationAttributes>
  implements PaperQuestionAttributes
{
  public id!: string;
  public paperId!: string;
  public questionNumber!: number;
  public questionTextEn!: string;
  public questionTextHi?: string;
  public optionAEn!: string;
  public optionBEn!: string;
  public optionCEn!: string;
  public optionDEn!: string;
  public optionAHi?: string;
  public optionBHi?: string;
  public optionCHi?: string;
  public optionDHi?: string;
  public correctOption!: 'A' | 'B' | 'C' | 'D';
  public explanationEn?: string;
  public explanationHi?: string;
  public marks!: number;
  public negativeMarks!: number;
  public section?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

PaperQuestion.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    paperId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'papers',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    questionNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    questionTextEn: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    questionTextHi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    optionAEn: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    optionBEn: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    optionCEn: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    optionDEn: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    optionAHi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    optionBHi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    optionCHi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    optionDHi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    correctOption: {
      type: DataTypes.ENUM('A', 'B', 'C', 'D'),
      allowNull: false,
    },
    explanationEn: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    explanationHi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    marks: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    negativeMarks: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    section: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'paper_questions',
    timestamps: true,
    indexes: [
      { fields: ['paperId'] },
      { fields: ['paperId', 'questionNumber'], unique: true },
    ],
  }
);

export default PaperQuestion;
