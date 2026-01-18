import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface NewsletterSubscriberAttributes {
  id: number;
  email: string;
  name?: string;
  isActive: boolean;
  subscribedAt: Date;
  unsubscribedAt?: Date;
  preferences?: {
    careerTips: boolean;
    examUpdates: boolean;
    collegeNews: boolean;
    scholarships: boolean;
  };
  source?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface NewsletterSubscriberCreationAttributes extends Optional<NewsletterSubscriberAttributes, 'id' | 'isActive' | 'subscribedAt'> {}

class NewsletterSubscriber extends Model<NewsletterSubscriberAttributes, NewsletterSubscriberCreationAttributes> 
  implements NewsletterSubscriberAttributes {
  public id!: number;
  public email!: string;
  public name?: string;
  public isActive!: boolean;
  public subscribedAt!: Date;
  public unsubscribedAt?: Date;
  public preferences?: {
    careerTips: boolean;
    examUpdates: boolean;
    collegeNews: boolean;
    scholarships: boolean;
  };
  public source?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

NewsletterSubscriber.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active'
    },
    subscribedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'subscribed_at'
    },
    unsubscribedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'unsubscribed_at'
    },
    preferences: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        careerTips: true,
        examUpdates: true,
        collegeNews: true,
        scholarships: true
      }
    },
    source: {
      type: DataTypes.STRING(100),
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'newsletter_subscribers',
    modelName: 'NewsletterSubscriber'
  }
);

export default NewsletterSubscriber;
