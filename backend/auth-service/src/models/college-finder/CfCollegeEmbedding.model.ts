import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export interface CfCollegeEmbeddingAttributes {
  id: string;
  collegeId: string;
  namespace: string;
  documentText: string;
  model: string;
  dataHash: string;
  metadata: {
    college_id: string;
    state: string;
    streams: string[];
    college_type: string;
    is_nirf_ranked: boolean;
    data_hash: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfCollegeEmbeddingCreationAttributes = Optional<
  CfCollegeEmbeddingAttributes,
  'id' | 'namespace' | 'createdAt' | 'updatedAt'
>;

export class CfCollegeEmbedding
  extends Model<CfCollegeEmbeddingAttributes, CfCollegeEmbeddingCreationAttributes>
  implements CfCollegeEmbeddingAttributes
{
  declare id: string;
  declare collegeId: string;
  declare namespace: string;
  declare documentText: string;
  declare model: string;
  declare dataHash: string;
  declare metadata: {
    college_id: string;
    state: string;
    streams: string[];
    college_type: string;
    is_nirf_ranked: boolean;
    data_hash: string;
  };
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfCollegeEmbedding.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'cf_colleges', key: 'id' },
      onDelete: 'CASCADE',
    },
    namespace: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'college-finder-v1',
    },
    documentText: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    model: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: process.env.CF_EMBEDDING_MODEL || 'gemini-embedding-001',
    },
    dataHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
  },
  {
    sequelize,
    tableName: 'cf_college_embeddings',
    indexes: [
      {
        unique: true,
        fields: ['college_id', 'namespace'],
        name: 'idx_cf_college_embeddings_college_ns',
      },
      {
        fields: ['namespace'],
        name: 'idx_cf_college_embeddings_namespace',
      },
      {
        fields: ['data_hash'],
        name: 'idx_cf_college_embeddings_data_hash',
      },
    ],
  },
);
