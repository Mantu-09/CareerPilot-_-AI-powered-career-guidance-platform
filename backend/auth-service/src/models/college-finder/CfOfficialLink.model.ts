import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

export type OfficialLinkType = 'website' | 'admissions' | 'helpline';
export type OfficialLinkStatus = 'verified' | 'outdated' | 'failed' | 'queued_for_review';

export interface CfOfficialLinkAttributes {
  id: string;
  collegeId: string;
  linkType: OfficialLinkType;
  url?: string | null;
  email?: string | null;
  phone?: string | null;
  sourceUrl: string;
  checkedAt?: Date | null;
  httpStatus?: number | null;
  isRedirect: boolean;
  finalUrl?: string | null;
  tlsValid: boolean;
  domainConsistent: boolean;
  status: OfficialLinkStatus;
  lastError?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CfOfficialLinkCreationAttributes = Optional<
  CfOfficialLinkAttributes,
  | 'id'
  | 'url'
  | 'email'
  | 'phone'
  | 'checkedAt'
  | 'httpStatus'
  | 'isRedirect'
  | 'finalUrl'
  | 'tlsValid'
  | 'domainConsistent'
  | 'status'
  | 'lastError'
  | 'createdAt'
  | 'updatedAt'
>;

export class CfOfficialLink
  extends Model<CfOfficialLinkAttributes, CfOfficialLinkCreationAttributes>
  implements CfOfficialLinkAttributes
{
  declare id: string;
  declare collegeId: string;
  declare linkType: OfficialLinkType;
  declare url: string | null;
  declare email: string | null;
  declare phone: string | null;
  declare sourceUrl: string;
  declare checkedAt: Date | null;
  declare httpStatus: number | null;
  declare isRedirect: boolean;
  declare finalUrl: string | null;
  declare tlsValid: boolean;
  declare domainConsistent: boolean;
  declare status: OfficialLinkStatus;
  declare lastError: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CfOfficialLink.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'college_id',
    },
    linkType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'link_type',
    },
    url: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    email: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    phone: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    sourceUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'source_url',
    },
    checkedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'checked_at',
    },
    httpStatus: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'http_status',
    },
    isRedirect: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_redirect',
    },
    finalUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'final_url',
    },
    tlsValid: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'tls_valid',
    },
    domainConsistent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'domain_consistent',
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'verified',
    },
    lastError: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'last_error',
    },
  },
  {
    sequelize,
    tableName: 'cf_official_links',
    timestamps: true,
    underscored: true,
  }
);
