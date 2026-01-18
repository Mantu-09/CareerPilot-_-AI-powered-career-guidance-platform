import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { UserRole } from '../types';

/**
 * Employee Attributes Interface
 */
interface EmployeeAttributes {
  id: string;
  userId: string;
  employeeId: string;  // Custom employee ID like EMP001
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  department: string;
  position: string;
  hireDate: Date;
  salary?: number;
  status: 'active' | 'inactive' | 'terminated';
  reportingTo?: string;  // Manager's employee ID
  permissions: string[];  // Additional custom permissions
  notes?: string;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface EmployeeCreationAttributes extends Optional<EmployeeAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

/**
 * Employee Model - For platform staff management
 */
class Employee extends Model<EmployeeAttributes, EmployeeCreationAttributes> implements EmployeeAttributes {
  public id!: string;
  public userId!: string;
  public employeeId!: string;
  public firstName!: string;
  public lastName!: string;
  public email!: string;
  public phone?: string;
  public role!: UserRole;
  public department!: string;
  public position!: string;
  public hireDate!: Date;
  public salary?: number;
  public status!: 'active' | 'inactive' | 'terminated';
  public reportingTo?: string;
  public permissions!: string[];
  public notes?: string;
  public createdBy!: string;
  public updatedBy?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  /**
   * Get full name
   */
  public get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}

/**
 * Initialize Employee Model
 */
Employee.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    employeeId: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    role: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    department: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    position: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    hireDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    salary: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'terminated'),
      allowNull: false,
      defaultValue: 'active',
    },
    reportingTo: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    permissions: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    updatedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'employees',
    indexes: [
      { fields: ['employee_id'] },
      { fields: ['email'] },
      { fields: ['department'] },
      { fields: ['status'] },
    ],
  }
);

export default Employee;
