import { Request, Response } from 'express';
import { Op, QueryTypes } from 'sequelize';
import { Property, PropertyOwner, PropertyImage, Amenity, Booking, PropertyInquiry, Room, PropertyReview, PropertyAmenity } from '../models';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

/**
 * Create property directly by admin (auto-verified, no owner account needed)
 * This is for PG owners who don't want to create an account on the platform
 */
export const createAdminProperty = async (req: Request, res: Response) => {
  try {
    const {
      // Property details
      property_name,
      property_type,
      gender_preference,
      description,
      address_line1,
      address_line2,
      landmark,
      locality,
      city,
      state,
      pincode,
      latitude,
      longitude,
      google_maps_link,
      nearby_colleges,
      nearby_metro,
      metro_distance_km,
      nearby_bus_stand,
      nearby_railway,
      room_types,
      min_rent,
      max_rent,
      security_deposit,
      maintenance_charges,
      electricity_charges,
      water_charges,
      notice_period_days,
      total_rooms,
      available_rooms,
      total_beds,
      available_beds,
      total_floors,
      gate_closing_time,
      visitor_allowed,
      opposite_gender_allowed,
      food_available,
      food_type,
      meals_provided,
      food_charges,
      food_optional,
      amenities,
      images,
      
      // Owner contact details (for display purposes, no account created)
      owner_name,
      owner_phone,
      owner_whatsapp,
      owner_email,
      owner_address
    } = req.body;

    // Validate required fields
    if (!property_name || !property_type || !city || !state) {
      return res.status(400).json({
        success: false,
        message: 'Property name, type, city, and state are required'
      });
    }

    if (min_rent === undefined || min_rent === null) {
      return res.status(400).json({
        success: false,
        message: 'Minimum rent is required'
      });
    }

    if (!owner_name || !owner_phone) {
      return res.status(400).json({
        success: false,
        message: 'Owner name and phone number are required'
      });
    }

    // Create or reuse a property owner record for the contact details
    // Try to find existing owner by email or phone first to avoid duplicate constraint errors
    let owner;
    const ownerEmail = owner_email || null;
    
    if (ownerEmail) {
      owner = await PropertyOwner.findOne({ where: { email: ownerEmail } });
    }
    if (!owner) {
      owner = await PropertyOwner.findOne({ where: { phone: owner_phone } });
    }
    
    if (owner) {
      // Update existing owner's info
      await owner.update({
        owner_name,
        whatsapp_number: owner_whatsapp || owner_phone,
        total_properties: (owner.total_properties || 0) + 1
      });
    } else {
      // Generate unique placeholder email if not provided
      const uniqueId = uuidv4().substring(0, 8);
      const placeholderEmail = ownerEmail || `${owner_phone}_${uniqueId}@placeholder.carrierpilot.com`;
      
      owner = await PropertyOwner.create({
        owner_name,
        phone: owner_phone,
        whatsapp_number: owner_whatsapp || owner_phone,
        email: placeholderEmail,
        is_verified: true,
        verification_status: 'verified',
        verified_at: new Date(),
        total_properties: 1,
        response_rate: 100
      });
    }

    // Generate slug for property
    const baseSlug = property_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const uniqueSlug = `${baseSlug}-${uuidv4().substring(0, 8)}`;

    // Create property with auto-verification
    const property = await Property.create({
      owner_id: owner.id,
      property_name,
      property_slug: uniqueSlug,
      property_type: property_type || 'pg',
      gender_preference: gender_preference || 'coed',
      description: description || '',
      address_line1: address_line1 || city, // Use city as fallback for address
      address_line2,
      landmark: landmark || '',
      locality: locality || city,
      city,
      state,
      pincode: pincode || '000000', // Default pincode if not provided
      latitude,
      longitude,
      google_maps_link,
      nearby_colleges: nearby_colleges ? JSON.stringify(nearby_colleges) : undefined,
      room_types: room_types ? JSON.stringify(room_types) : undefined,
      nearby_metro,
      metro_distance_km,
      nearby_bus_stand,
      nearby_railway,
      min_rent: Number(min_rent),
      max_rent: max_rent ? Number(max_rent) : Number(min_rent),
      security_deposit: security_deposit ? Number(security_deposit) : 0,
      maintenance_charges: maintenance_charges ? Number(maintenance_charges) : 0,
      electricity_charges: electricity_charges || 'extra',
      water_charges: water_charges || 'included',
      notice_period_days: notice_period_days ? Number(notice_period_days) : 30,
      total_rooms: total_rooms ? Number(total_rooms) : 1,
      available_rooms: available_rooms ? Number(available_rooms) : (total_rooms ? Number(total_rooms) : 1),
      total_beds: total_beds ? Number(total_beds) : 1,
      available_beds: available_beds ? Number(available_beds) : (total_beds ? Number(total_beds) : 1),
      total_floors: total_floors ? Number(total_floors) : 1,
      gate_closing_time,
      visitor_allowed: visitor_allowed !== false,
      opposite_gender_allowed: opposite_gender_allowed || false,
      food_available: food_available || false,
      food_type: food_type || 'veg',
      meals_provided: meals_provided ? JSON.stringify(meals_provided) : undefined,
      food_charges: food_charges ? Number(food_charges) : 0,
      food_optional: food_optional !== false,
      // Admin-added properties are auto-verified and active
      status: 'active',
      is_verified: true,
      verified_at: new Date()
    });

    // Add amenities if provided
    if (amenities && Array.isArray(amenities) && amenities.length > 0) {
      // Find amenities by name if strings are provided
      const amenityWhere = amenities[0] && typeof amenities[0] === 'string'
        ? { name: { [Op.in]: amenities.map((a: string) => a.toLowerCase().replace(/\s+/g, '_')) } }
        : { id: { [Op.in]: amenities } };
      
      const amenityRecords = await Amenity.findAll({ where: amenityWhere });
      
      if (amenityRecords.length > 0) {
        await (property as any).setAmenities(amenityRecords);
      }
    }

    // Add images if provided
    console.log('Images received for property creation:', images);
    if (images && Array.isArray(images) && images.length > 0) {
      console.log(`Creating ${images.length} property images...`);
      for (let i = 0; i < images.length; i++) {
        const imageData = {
          property_id: property.id,
          image_url: images[i].url || images[i],
          thumbnail_url: images[i].thumbnail || images[i].url || images[i],
          image_type: images[i].type || 'exterior',
          caption: images[i].caption || `Property image ${i + 1}`,
          is_primary: i === 0,
          display_order: i + 1
        };
        console.log(`Creating image ${i + 1}:`, imageData.image_url);
        await PropertyImage.create(imageData);
      }
      console.log('All images created successfully');
    } else {
      console.log('No images provided for property');
    }

    // Fetch complete property with associations
    const createdProperty = await Property.findByPk(property.id, {
      include: [
        { 
          model: PropertyOwner, 
          as: 'owner',
          attributes: ['id', 'owner_name', 'phone', 'whatsapp_number', 'email', 'is_verified']
        },
        { 
          model: Amenity, 
          as: 'amenities', 
          through: { attributes: [] } 
        },
        {
          model: PropertyImage,
          as: 'images',
          order: [['display_order', 'ASC']]
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Property created and verified successfully. It is now visible to students.',
      data: createdProperty
    });
  } catch (error: any) {
    console.error('Error creating admin property:', error);
    // Provide detailed error info for debugging
    let errorDetails = 'Unknown error';
    if (error && error.message) {
      errorDetails = error.message;
      if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
        errorDetails = error.errors?.map((e: any) => `${e.path}: ${e.message}`).join(', ') || error.message;
      }
    }
    res.status(500).json({
      success: false,
      message: 'Failed to create property',
      error: errorDetails,
      details: error?.errors || error?.original || null
    });
  }
};

/**
 * Get all properties for admin (including drafts, inactive)
 */
export const getAdminProperties = async (req: Request, res: Response) => {
  try {
    const {
      search,
      status,
      is_verified,
      property_type,
      city,
      page = 1,
      limit = 20
    } = req.query;

    const where: any = {};

    if (search) {
      where[Op.or] = [
        { property_name: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } },
        { locality: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (status) where.status = status;
    if (is_verified !== undefined) where.is_verified = is_verified === 'true';
    if (property_type) where.property_type = property_type;
    if (city) where.city = { [Op.iLike]: `%${city}%` };

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: properties } = await Property.findAndCountAll({
      where,
      include: [
        {
          model: PropertyOwner,
          as: 'owner',
          attributes: ['id', 'owner_name', 'phone', 'email', 'is_verified']
        },
        {
          model: PropertyImage,
          as: 'images',
          attributes: ['id', 'image_url', 'thumbnail_url', 'is_primary'],
          limit: 3
        }
      ],
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset,
      distinct: true
    });

    res.json({
      success: true,
      data: {
        properties,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching admin properties:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch properties',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Verify a property
 */
export const verifyProperty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const property = await Property.findByPk(id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    await property.update({
      is_verified: true,
      verified_at: new Date(),
      status: 'active'
    });

    res.json({
      success: true,
      message: 'Property verified successfully',
      data: property
    });
  } catch (error) {
    console.error('Error verifying property:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify property',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Toggle property status (active/inactive)
 */
export const togglePropertyStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const property = await Property.findByPk(id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    const validStatuses = ['active', 'inactive', 'suspended', 'under_review'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    await property.update({ status });

    res.json({
      success: true,
      message: `Property status updated to ${status}`,
      data: property
    });
  } catch (error) {
    console.error('Error updating property status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update property status',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Delete property
 */
export const deleteProperty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const property = await Property.findByPk(id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Delete associated images
    await PropertyImage.destroy({ where: { property_id: id } });

    // Delete property
    await property.destroy();

    // Decrement owner's property count
    if (property.owner_id) {
      await PropertyOwner.decrement('total_properties', { 
        where: { id: property.owner_id } 
      });
    }

    res.json({
      success: true,
      message: 'Property deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting property:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete property',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Update property details (room_types, totals, etc.)
 */
export const updateProperty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const property = await Property.findByPk(id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Handle room_types JSON
    if (updateData.room_types && typeof updateData.room_types === 'object') {
      updateData.room_types = JSON.stringify(updateData.room_types);
    }

    // Handle nearby_colleges JSON
    if (updateData.nearby_colleges && Array.isArray(updateData.nearby_colleges)) {
      updateData.nearby_colleges = JSON.stringify(updateData.nearby_colleges);
    }

    await property.update(updateData);

    // Fetch updated property with associations
    const updatedProperty = await Property.findByPk(id, {
      include: [
        { model: PropertyOwner, as: 'owner', attributes: ['id', 'owner_name', 'phone', 'email', 'is_verified'] },
        { model: PropertyImage, as: 'images', order: [['display_order', 'ASC']] },
        { model: Amenity, as: 'amenities', through: { attributes: [] } }
      ]
    });

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: updatedProperty
    });
  } catch (error: any) {
    console.error('Error updating property:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update property',
      error: error?.message || 'Unknown error'
    });
  }
};

/**
 * Add images to existing property
 */
export const addPropertyImages = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { images } = req.body;

    const property = await Property.findByPk(id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Images array is required'
      });
    }

    // Get current image count for display_order
    const existingCount = await PropertyImage.count({ where: { property_id: id } });

    // Add new images
    const createdImages = [];
    for (let i = 0; i < images.length; i++) {
      const img = await PropertyImage.create({
        property_id: id,
        image_url: images[i].url || images[i],
        thumbnail_url: images[i].thumbnail || images[i].url || images[i],
        image_type: images[i].type || 'exterior',
        caption: images[i].caption || `Property image ${existingCount + i + 1}`,
        is_primary: existingCount === 0 && i === 0,
        display_order: existingCount + i + 1
      });
      createdImages.push(img);
    }

    res.json({
      success: true,
      message: `${createdImages.length} image(s) added successfully`,
      data: { images: createdImages }
    });
  } catch (error: any) {
    console.error('Error adding property images:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add images',
      error: error?.message || 'Unknown error'
    });
  }
};

/**
 * Update property amenities
 */
export const updatePropertyAmenities = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amenities } = req.body;

    console.log('Updating amenities for property:', id, 'amenities:', amenities);

    const property = await Property.findByPk(id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (!amenities || !Array.isArray(amenities)) {
      return res.status(400).json({
        success: false,
        message: 'Amenities array is required'
      });
    }

    // Find amenities by name (already lowercase with underscores from frontend)
    const amenityNames = amenities.map((a: string) => a.toLowerCase().replace(/\s+/g, '_'));
    console.log('Looking for amenities:', amenityNames);
    
    const amenityRecords = await Amenity.findAll({
      where: { name: { [Op.in]: amenityNames } }
    });

    console.log('Found amenities:', amenityRecords.map(a => ({ id: a.id, name: a.name })));

    // Delete existing property amenities using raw SQL
    console.log('Deleting existing amenities...');
    await sequelize.query(
      'DELETE FROM property_amenities WHERE property_id = :propertyId',
      { replacements: { propertyId: id }, type: QueryTypes.DELETE }
    );
    console.log('Deleted existing amenities');

    // Insert new property amenities using raw SQL with INSERT OR REPLACE for SQLite
    if (amenityRecords.length > 0) {
      console.log('Inserting new amenities...');
      for (const amenity of amenityRecords) {
        console.log('Inserting amenity:', amenity.id, amenity.name);
        await sequelize.query(
          `INSERT OR REPLACE INTO property_amenities (property_id, amenity_id, created_at) VALUES (:propertyId, :amenityId, CURRENT_TIMESTAMP)`,
          { replacements: { propertyId: id, amenityId: amenity.id }, type: QueryTypes.INSERT }
        );
      }
      console.log('Inserted all amenities');
    }

    // Return success without fetching updated property (to avoid potential errors there)
    res.json({
      success: true,
      message: `${amenityRecords.length} amenities updated successfully`
    });
  } catch (error: any) {
    console.error('Error updating property amenities:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update amenities',
      error: error?.message || 'Unknown error'
    });
  }
};

/**
 * Add a room to property
 */
export const addPropertyRoom = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      room_name,
      room_type = 'single',
      floor_number = 1,
      total_beds = 1,
      available_beds,
      rent_per_bed,
      rent_per_room,
      is_attached_bathroom = false,
      is_ac = false,
      is_furnished = true
    } = req.body;

    const property = await Property.findByPk(id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Map simple room types to database enum values
    const roomTypeMap: { [key: string]: string } = {
      'single': 'single',
      'double': 'sharing_2',
      'triple': 'sharing_3',
      'quad': 'sharing_4',
      'dormitory': 'dormitory'
    };

    const dbRoomType = roomTypeMap[room_type] || 'single';
    const roomCount = await Room.count({ where: { property_id: id } });

    const room = await Room.create({
      property_id: id,
      room_name: room_name || `Room ${roomCount + 1}`,
      room_number: String(roomCount + 1),
      room_type: dbRoomType as any,
      floor_number,
      total_beds,
      available_beds: available_beds ?? total_beds,
      rent_per_bed: rent_per_bed || property.min_rent,
      rent_per_room: rent_per_room || (rent_per_bed ? rent_per_bed * total_beds : property.min_rent * total_beds),
      is_attached_bathroom,
      is_ac,
      is_furnished,
      is_available: true,
      is_balcony: false
    });

    res.status(201).json({
      success: true,
      message: 'Room added successfully',
      data: { room }
    });
  } catch (error: any) {
    console.error('Error adding room:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add room',
      error: error?.message || 'Unknown error'
    });
  }
};

/**
 * Get all owners for admin
 */
export const getOwners = async (req: Request, res: Response) => {
  try {
    const { search, is_verified, page = 1, limit = 20 } = req.query;

    const where: any = {};

    if (search) {
      where[Op.or] = [
        { owner_name: { [Op.iLike]: `%${search}%` } },
        { phone: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (is_verified !== undefined) where.is_verified = is_verified === 'true';

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: owners } = await PropertyOwner.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset
    });

    res.json({
      success: true,
      data: {
        owners,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching owners:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch owners',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Verify owner
 */
export const verifyOwner = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const owner = await PropertyOwner.findByPk(id);
    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Owner not found'
      });
    }

    await owner.update({
      is_verified: true,
      verification_status: 'verified',
      verified_at: new Date()
    });

    res.json({
      success: true,
      message: 'Owner verified successfully',
      data: owner
    });
  } catch (error) {
    console.error('Error verifying owner:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify owner',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Delete owner
 */
export const deleteOwner = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const owner = await PropertyOwner.findByPk(id);
    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Owner not found'
      });
    }

    // Check if owner has properties
    const propertyCount = await Property.count({ where: { owner_id: id } });
    if (propertyCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete owner with ${propertyCount} properties. Delete properties first.`
      });
    }

    await owner.destroy();

    res.json({
      success: true,
      message: 'Owner deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting owner:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete owner',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get admin stats
 */
export const getAdminStats = async (req: Request, res: Response) => {
  try {
    const [
      totalProperties,
      activeProperties,
      verifiedProperties,
      pendingProperties,
      totalOwners,
      verifiedOwners,
      totalBookings,
      pendingBookings,
      totalInquiries
    ] = await Promise.all([
      Property.count(),
      Property.count({ where: { status: 'active' } }),
      Property.count({ where: { is_verified: true } }),
      Property.count({ where: { status: 'under_review' } }),
      PropertyOwner.count(),
      PropertyOwner.count({ where: { is_verified: true } }),
      Booking.count(),
      Booking.count({ where: { booking_status: 'pending' } }),
      PropertyInquiry.count()
    ]);

    // Get recent properties
    const recentProperties = await Property.findAll({
      include: [
        { model: PropertyOwner, as: 'owner', attributes: ['owner_name', 'phone'] }
      ],
      order: [['created_at', 'DESC']],
      limit: 5
    });

    res.json({
      success: true,
      data: {
        stats: {
          properties: {
            total: totalProperties,
            active: activeProperties,
            verified: verifiedProperties,
            pending: pendingProperties
          },
          owners: {
            total: totalOwners,
            verified: verifiedOwners
          },
          bookings: {
            total: totalBookings,
            pending: pendingBookings
          },
          inquiries: {
            total: totalInquiries
          }
        },
        recentProperties
      }
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stats',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Activate all draft properties
 * Utility endpoint to make all draft properties active
 */
export const activateAllDraftProperties = async (req: Request, res: Response) => {
  try {
    const draftProperties = await Property.findAll({
      where: { status: 'draft' }
    });

    const count = draftProperties.length;

    if (count === 0) {
      return res.json({
        success: true,
        message: 'No draft properties found',
        data: { activated: 0 }
      });
    }

    // Update all draft properties to active
    await Property.update(
      { status: 'active' },
      { where: { status: 'draft' } }
    );

    res.json({
      success: true,
      message: `Successfully activated ${count} properties`,
      data: { 
        activated: count,
        properties: draftProperties.map(p => ({
          id: p.id,
          name: p.property_name,
          city: p.city
        }))
      }
    });
  } catch (error) {
    console.error('Error activating draft properties:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to activate properties',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
