/**
 * Tutor Contact Request Model
 * 
 * Tracks contact requests from parents to home tutors
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export enum ContactRequestStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  CONTACTED = 'contacted',
  DEMO_SCHEDULED = 'demo_scheduled',
  ENROLLED = 'enrolled',
  CANCELLED = 'cancelled'
}

interface TutorContactRequestAttributes {
  id: string;
  tutor_id: string;
  parent_user_id: string;
  
  // Parent/Student Details
  parent_name: string;
  parent_phone: string;
  parent_email: string;
  student_name: string;
  student_class: string;
  student_board: string;
  
  // Request Details
  subjects_needed: string;       // JSON array
  preferred_days: string;        // JSON array
  preferred_time: string;
  location: string;
  message?: string;
  
  // Status
  status: ContactRequestStatus;
  tutor_response?: string;
  demo_scheduled_at?: Date;
  
  // Timestamps
  created_at: Date;
  updated_at: Date;
}

interface TutorContactRequestCreationAttributes extends Optional<TutorContactRequestAttributes,
  'id' | 'message' | 'status' | 'tutor_response' | 'demo_scheduled_at' | 'created_at' | 'updated_at'
> {}

class TutorContactRequest extends Model<TutorContactRequestAttributes, TutorContactRequestCreationAttributes> 
  implements TutorContactRequestAttributes {
  public id!: string;
  public tutor_id!: string;
  public parent_user_id!: string;
  
  public parent_name!: string;
  public parent_phone!: string;
  public parent_email!: string;
  public student_name!: string;
  public student_class!: string;
  public student_board!: string;
  
  public subjects_needed!: string;
  public preferred_days!: string;
  public preferred_time!: string;
  public location!: string;
  public message?: string;
  
  public status!: ContactRequestStatus;
  public tutor_response?: string;
  public demo_scheduled_at?: Date;
  
  public created_at!: Date;
  public updated_at!: Date;
}

TutorContactRequest.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tutor_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    parent_user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    
    parent_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    parent_phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    parent_email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    student_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    student_class: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    student_board: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    
    subjects_needed: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    preferred_days: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    preferred_time: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    location: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    
    status: {
      type: DataTypes.ENUM(...Object.values(ContactRequestStatus)),
      allowNull: false,
      defaultValue: ContactRequestStatus.PENDING,
    },
    tutor_response: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    demo_scheduled_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'tutor_contact_requests',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['tutor_id'] },
      { fields: ['parent_user_id'] },
      { fields: ['status'] },
    ],
  }
);

export default TutorContactRequest;
