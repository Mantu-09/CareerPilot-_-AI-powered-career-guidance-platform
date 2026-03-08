import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

// PG Owner Application attributes
export interface PGOwnerApplicationAttributes {
  id: string;
  applicationNumber: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  // PG Details
  pgName: string;
  pgType: 'boys' | 'girls' | 'co-ed';
  propertyType: 'apartment' | 'independent_house' | 'villa' | 'hostel';
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  // Owner Details
  ownerAadhar: string;
  ownerPan?: string;
  experience: number;
  totalRooms: number;
  availableRooms: number;
  // Amenities & Facilities
  amenities: string[];
  foodIncluded: boolean;
  mealTypes?: string[];
  roomTypes: string[];
  priceRangeMin: number;
  priceRangeMax: number;
  // Documents
  documents: {
    propertyOwnership?: string;
    idProof?: string;
    propertyPhotos?: string[];
    noc?: string;
    registrationCertificate?: string;
  };
  // Additional Info
  bio: string;
  rules: string[];
  nearbyPlaces: { name: string; distance: string }[];
  // Status
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  reviewNotes?: string;
  reviewedById?: string;
  reviewedByName?: string;
  reviewedAt?: Date;
  approvedAt?: Date;
  rejectedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PGOwnerApplicationCreationAttributes extends Optional<PGOwnerApplicationAttributes, 'id' | 'applicationNumber' | 'userId' | 'avatar' | 'landmark' | 'ownerPan' | 'mealTypes' | 'reviewNotes' | 'reviewedById' | 'reviewedByName' | 'reviewedAt' | 'approvedAt' | 'rejectedAt' | 'createdAt' | 'updatedAt'> {}

export class PGOwnerApplication extends Model<PGOwnerApplicationAttributes, PGOwnerApplicationCreationAttributes> implements PGOwnerApplicationAttributes {
  public id!: string;
  public applicationNumber!: string;
  public userId?: string;
  public name!: string;
  public email!: string;
  public phone!: string;
  public avatar?: string;
  public pgName!: string;
  public pgType!: 'boys' | 'girls' | 'co-ed';
  public propertyType!: 'apartment' | 'independent_house' | 'villa' | 'hostel';
  public address!: string;
  public city!: string;
  public state!: string;
  public pincode!: string;
  public landmark?: string;
  public ownerAadhar!: string;
  public ownerPan?: string;
  public experience!: number;
  public totalRooms!: number;
  public availableRooms!: number;
  public amenities!: string[];
  public foodIncluded!: boolean;
  public mealTypes?: string[];
  public roomTypes!: string[];
  public priceRangeMin!: number;
  public priceRangeMax!: number;
  public documents!: {
    propertyOwnership?: string;
    idProof?: string;
    propertyPhotos?: string[];
    noc?: string;
    registrationCertificate?: string;
  };
  public bio!: string;
  public rules!: string[];
  public nearbyPlaces!: { name: string; distance: string }[];
  public status!: 'pending' | 'approved' | 'rejected' | 'under_review';
  public reviewNotes?: string;
  public reviewedById?: string;
  public reviewedByName?: string;
  public reviewedAt?: Date;
  public approvedAt?: Date;
  public rejectedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

PGOwnerApplication.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    applicationNumber: {
      type: DataTypes.STRING(20),
      unique: true,
      allowNull: false,
      field: 'application_number',
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id',
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    avatar: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    pgName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'pg_name',
    },
    pgType: {
      type: DataTypes.ENUM('boys', 'girls', 'co-ed'),
      allowNull: false,
      field: 'pg_type',
    },
    propertyType: {
      type: DataTypes.ENUM('apartment', 'independent_house', 'villa', 'hostel'),
      allowNull: false,
      field: 'property_type',
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    landmark: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    ownerAadhar: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'owner_aadhar',
    },
    ownerPan: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'owner_pan',
    },
    experience: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalRooms: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_rooms',
    },
    availableRooms: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'available_rooms',
    },
    amenities: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    foodIncluded: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'food_included',
    },
    mealTypes: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'meal_types',
    },
    roomTypes: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'room_types',
    },
    priceRangeMin: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'price_range_min',
    },
    priceRangeMax: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'price_range_max',
    },
    documents: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    rules: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    nearbyPlaces: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      field: 'nearby_places',
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'under_review'),
      allowNull: false,
      defaultValue: 'pending',
    },
    reviewNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'review_notes',
    },
    reviewedById: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'reviewed_by_id',
    },
    reviewedByName: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'reviewed_by_name',
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'reviewed_at',
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'approved_at',
    },
    rejectedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'rejected_at',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    modelName: 'PGOwnerApplication',
    tableName: 'pg_owner_applications',
    underscored: true,
    timestamps: true,
    hooks: {
      beforeCreate: async (application) => {
        // Generate application number
        const date = new Date();
        const year = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        application.applicationNumber = `PGO${year}${month}${random}`;
      },
    },
  }
);

export default PGOwnerApplication;
