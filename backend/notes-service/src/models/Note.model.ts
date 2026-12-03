import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export type NoteStatus = 'draft' | 'published' | 'archived';

export interface NoteAttributes {
  id: string;
  subjectId: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  /** Private storage key — NEVER returned to client as-is */
  pdfUrl: string;
  pages?: number;
  semesterOrYear?: string;
  language: string;
  status: NoteStatus;
  viewCount: number;
  downloadCount: number;
  source?: string | null;
  sourceUrl?: string | null;
  license?: string | null;
  copyrightHolder?: string | null;
  uploaderAttestation?: boolean | null;
  createdAt?: Date;
}

interface NoteCreationAttributes
  extends Optional<
    NoteAttributes,
    | 'id'
    | 'description'
    | 'thumbnailUrl'
    | 'pages'
    | 'semesterOrYear'
    | 'language'
    | 'status'
    | 'viewCount'
    | 'downloadCount'
    | 'source'
    | 'sourceUrl'
    | 'license'
    | 'copyrightHolder'
    | 'uploaderAttestation'
    | 'createdAt'
  > {}

export class Note extends Model<NoteAttributes, NoteCreationAttributes>
  implements NoteAttributes {
  public id!: string;
  public subjectId!: string;
  public title!: string;
  public description?: string;
  public thumbnailUrl?: string;
  public pdfUrl!: string;
  public pages?: number;
  public semesterOrYear?: string;
  public language!: string;
  public status!: NoteStatus;
  public viewCount!: number;
  public downloadCount!: number;
  public source?: string | null;
  public sourceUrl?: string | null;
  public license?: string | null;
  public copyrightHolder?: string | null;
  public uploaderAttestation?: boolean | null;
  public readonly createdAt!: Date;
}

Note.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    subjectId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'subject_id',
      references: { model: 'note_subjects', key: 'id' },
    },
    title: { type: DataTypes.STRING(300), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    thumbnailUrl: { type: DataTypes.TEXT, allowNull: true, field: 'thumbnail_url' },
    pdfUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'pdf_url',
      // SECURITY: never serialised raw — StorageService generates signed URLs
    },
    pages: { type: DataTypes.SMALLINT, allowNull: true },
    semesterOrYear: { type: DataTypes.STRING(50), allowNull: true, field: 'semester_or_year' },
    language: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'English' },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'archived'),
      allowNull: false,
      defaultValue: 'draft',
    },
    viewCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'view_count' },
    downloadCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'download_count' },
    source: { type: DataTypes.STRING(250), allowNull: true },
    sourceUrl: { type: DataTypes.TEXT, allowNull: true, field: 'source_url' },
    license: { type: DataTypes.STRING(120), allowNull: true },
    copyrightHolder: { type: DataTypes.STRING(200), allowNull: true, field: 'copyright_holder' },
    uploaderAttestation: { type: DataTypes.BOOLEAN, allowNull: true, field: 'uploader_attestation' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
  },
  {
    sequelize,
    tableName: 'notes',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: false, // notes table has no updated_at
  }
);

export default Note;