import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

/**
 * Audit Log Action Types
 */
export enum AuditAction {
  // User Actions
  USER_CREATE = 'user_create',
  USER_UPDATE = 'user_update',
  USER_DELETE = 'user_delete',
  USER_LOGIN = 'user_login',
  USER_LOGOUT = 'user_logout',
  USER_PASSWORD_CHANGE = 'user_password_change',
  USER_ROLE_CHANGE = 'user_role_change',
  USER_STATUS_CHANGE = 'user_status_change',
  
  // Employee Actions
  EMPLOYEE_CREATE = 'employee_create',
  EMPLOYEE_UPDATE = 'employee_update',
  EMPLOYEE_DELETE = 'employee_delete',
  EMPLOYEE_TERMINATE = 'employee_terminate',
  
  // Content Actions
  CONTENT_CREATE = 'content_create',
  CONTENT_UPDATE = 'content_update',
  CONTENT_DELETE = 'content_delete',
  CONTENT_APPROVE = 'content_approve',
  CONTENT_REJECT = 'content_reject',
  
  // System Actions
  SYSTEM_SETTING_CHANGE = 'system_setting_change',
  SERVICE_START = 'service_start',
  SERVICE_STOP = 'service_stop',
  
  // Security Actions
  PERMISSION_GRANT = 'permission_grant',
  PERMISSION_REVOKE = 'permission_revoke',
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
  
  // Data Actions
  DATA_EXPORT = 'data_export',
  REPORT_GENERATE = 'report_generate',
}

/**
 * Audit Log Attributes Interface
 */
interface AuditLogAttributes {
  id: string;
  userId: string;
  userEmail: string;
  userRole: string;
  action: AuditAction;
  resource: string;        // What was affected (e.g., 'user', 'employee', 'teacher')
  resourceId?: string;     // ID of the affected resource
  description: string;
  previousValue?: object;  // State before change
  newValue?: object;       // State after change
  ipAddress?: string;
  userAgent?: string;
  metadata?: object;       // Additional data
  createdAt?: Date;
}

interface AuditLogCreationAttributes extends Optional<AuditLogAttributes, 'id' | 'createdAt'> {}

/**
 * Audit Log Model - Track all admin actions
 */
class AuditLog extends Model<AuditLogAttributes, AuditLogCreationAttributes> implements AuditLogAttributes {
  public id!: string;
  public userId!: string;
  public userEmail!: string;
  public userRole!: string;
  public action!: AuditAction;
  public resource!: string;
  public resourceId?: string;
  public description!: string;
  public previousValue?: object;
  public newValue?: object;
  public ipAddress?: string;
  public userAgent?: string;
  public metadata?: object;

  public readonly createdAt!: Date;

  /**
   * Create audit log entry
   */
  static async log(data: Omit<AuditLogCreationAttributes, 'id'>): Promise<AuditLog> {
    return AuditLog.create(data);
  }
}

/**
 * Initialize Audit Log Model
 */
AuditLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    userEmail: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    userRole: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    action: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    resource: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    resourceId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    previousValue: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    newValue: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      allowNull: true,
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'audit_logs',
    timestamps: true,
    updatedAt: false,  // Audit logs should not be updated
    indexes: [
      { fields: ['user_id'] },
      { fields: ['action'] },
      { fields: ['resource'] },
      { fields: ['created_at'] },
    ],
  }
);

export default AuditLog;
