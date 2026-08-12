import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface NoteSubjectAttributes {
  id: string;
  streamId: string;
  name: string;
  slug: string;
}

interface NoteSubjectCreationAttributes extends Optional<NoteSubjectAttributes, 'id'> {}

export class NoteSubject extends Model<NoteSubjectAttributes, NoteSubjectCreationAttributes>
  implements NoteSubjectAttributes {
  public id!: string;
  public streamId!: string;
  public name!: string;
  public slug!: string;
}

NoteSubject.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    streamId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'stream_id',
      references: { model: 'streams', key: 'id' },
    },
    name: { type: DataTypes.STRING(200), allowNull: false },
    slug: { type: DataTypes.STRING(200), allowNull: false },
  },
  {
    sequelize,
    tableName: 'note_subjects',
    timestamps: false,
  }
);

export default NoteSubject;