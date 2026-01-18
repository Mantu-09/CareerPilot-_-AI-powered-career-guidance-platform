// Export all models
import PropertyOwner from './PropertyOwner.model';
import Property from './Property.model';
import Room from './Room.model';
import { Amenity, PropertyAmenity } from './Amenity.model';
import PropertyImage from './PropertyImage.model';
import PropertyInquiry from './PropertyInquiry.model';
import PropertyReview from './PropertyReview.model';
import Booking from './Booking.model';
import SavedProperty from './SavedProperty.model';
import RoommateProfile from './RoommateProfile.model';
import RoommateMatch from './RoommateMatch.model';

// ============================================
// Model Associations
// ============================================

// PropertyOwner -> Properties (One to Many)
PropertyOwner.hasMany(Property, {
  foreignKey: 'owner_id',
  as: 'properties'
});
Property.belongsTo(PropertyOwner, {
  foreignKey: 'owner_id',
  as: 'owner'
});

// Property -> Rooms (One to Many)
Property.hasMany(Room, {
  foreignKey: 'property_id',
  as: 'rooms'
});
Room.belongsTo(Property, {
  foreignKey: 'property_id',
  as: 'property'
});

// Property -> Images (One to Many)
Property.hasMany(PropertyImage, {
  foreignKey: 'property_id',
  as: 'images'
});
PropertyImage.belongsTo(Property, {
  foreignKey: 'property_id',
  as: 'property'
});

// Property -> Amenities (Many to Many)
Property.belongsToMany(Amenity, {
  through: PropertyAmenity,
  foreignKey: 'property_id',
  otherKey: 'amenity_id',
  as: 'amenities'
});
Amenity.belongsToMany(Property, {
  through: PropertyAmenity,
  foreignKey: 'amenity_id',
  otherKey: 'property_id',
  as: 'properties'
});

// Property -> Inquiries (One to Many)
Property.hasMany(PropertyInquiry, {
  foreignKey: 'property_id',
  as: 'inquiries'
});
PropertyInquiry.belongsTo(Property, {
  foreignKey: 'property_id',
  as: 'property'
});

// Property -> Reviews (One to Many)
Property.hasMany(PropertyReview, {
  foreignKey: 'property_id',
  as: 'reviews'
});
PropertyReview.belongsTo(Property, {
  foreignKey: 'property_id',
  as: 'property'
});

// Property -> Bookings (One to Many)
Property.hasMany(Booking, {
  foreignKey: 'property_id',
  as: 'bookings'
});
Booking.belongsTo(Property, {
  foreignKey: 'property_id',
  as: 'property'
});

// Room -> Bookings (One to Many)
Room.hasMany(Booking, {
  foreignKey: 'room_id',
  as: 'bookings'
});
Booking.belongsTo(Room, {
  foreignKey: 'room_id',
  as: 'room'
});

// Property -> Saved Properties (One to Many)
Property.hasMany(SavedProperty, {
  foreignKey: 'property_id',
  as: 'saves'
});
SavedProperty.belongsTo(Property, {
  foreignKey: 'property_id',
  as: 'property'
});

// ============================================
// RentMate - Roommate Matching Associations
// ============================================

// RoommateProfile -> RoommateMatch (One to Many - as initiator)
RoommateProfile.hasMany(RoommateMatch, {
  foreignKey: 'profile_id_1',
  as: 'initiated_matches'
});
RoommateMatch.belongsTo(RoommateProfile, {
  foreignKey: 'profile_id_1',
  as: 'initiator_profile'
});

// RoommateProfile -> RoommateMatch (One to Many - as receiver)
RoommateProfile.hasMany(RoommateMatch, {
  foreignKey: 'profile_id_2',
  as: 'received_matches'
});
RoommateMatch.belongsTo(RoommateProfile, {
  foreignKey: 'profile_id_2',
  as: 'matched_profile'
});

// Export all models
export {
  PropertyOwner,
  Property,
  Room,
  Amenity,
  PropertyAmenity,
  PropertyImage,
  PropertyInquiry,
  PropertyReview,
  Booking,
  SavedProperty,
  RoommateProfile,
  RoommateMatch
};

export default {
  PropertyOwner,
  Property,
  Room,
  Amenity,
  PropertyAmenity,
  PropertyImage,
  PropertyInquiry,
  PropertyReview,
  Booking,
  SavedProperty,
  RoommateProfile,
  RoommateMatch
};
