import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Property, PropertyOwner, Room, Amenity, PropertyImage, PropertyReview, PropertyInquiry } from '../models';
import {
  shapePublicProperty,
  shapePublicPropertyReview,
  isPrivilegedAccommodationViewer,
} from '../utils/publicPiiSanitizer';

/**
 * Get all properties with filters
 */
export const getProperties = async (req: Request, res: Response) => {
  try {
    const {
      search,
      city,
      state,
      locality,
      pincode,
      property_type,
      gender,
      min_rent,
      max_rent,
      amenities,
      food_available,
      verified_only,
      featured_only,
      occupancy,
      page = 1,
      limit = 20,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    const where: any = { status: 'active' };

    // Search filter
    if (search) {
      where[Op.or] = [
        { property_name: { [Op.iLike]: `%${search}%` } },
        { locality: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } },
        { landmark: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Location filters
    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (state) where.state = { [Op.iLike]: `%${state}%` };
    if (locality) where.locality = { [Op.iLike]: `%${locality}%` };
    if (pincode) where.pincode = pincode;

    // Property type filter
    if (property_type) {
      const types = String(property_type).split(',');
      where.property_type = { [Op.in]: types };
    }

    // Gender preference filter
    if (gender && gender !== 'all') {
      where.gender_preference = { [Op.in]: [gender, 'coed'] };
    }

    // Price range filter
    if (min_rent || max_rent) {
      where.min_rent = {};
      if (min_rent) where.min_rent[Op.gte] = Number(min_rent);
      if (max_rent) where.max_rent = { [Op.lte]: Number(max_rent) };
    }

    // Food availability
    if (food_available === 'true') {
      where.food_available = true;
    }

    // Verified only
    if (verified_only === 'true') {
      where.is_verified = true;
    }

    // Featured only
    if (featured_only === 'true') {
      where.is_featured = true;
    }

    const offset = (Number(page) - 1) * Number(limit);

    // Build include for amenities filter
    const include: any[] = [
      {
        model: PropertyOwner,
        as: 'owner',
        attributes: ['id', 'user_id', 'owner_name', 'phone', 'is_verified', 'rating', 'response_rate']
      },
      {
        model: PropertyImage,
        as: 'images',
        attributes: ['id', 'image_url', 'thumbnail_url', 'image_type', 'is_primary', 'display_order'],
        separate: true,
        order: [['is_primary', 'DESC'], ['display_order', 'ASC']],
        required: false
      },
      {
        model: Amenity,
        as: 'amenities',
        attributes: ['id', 'name', 'display_name', 'icon', 'category'],
        through: { attributes: [] }
      }
    ];

    // Sorting
    const validSortFields = ['min_rent', 'max_rent', 'created_at', 'views_count', 'available_from'];
    const sortField = validSortFields.includes(String(sort_by)) ? String(sort_by) : 'created_at';
    const order: any[] = [[sortField, String(sort_order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC']];

    // Featured properties first
    order.unshift(['is_featured', 'DESC']);

    let count = 0;
    let properties: any[] = [];

    try {
      const result = await Property.findAndCountAll({
        where,
        include,
        order,
        limit: Math.min(Number(limit), 100),
        offset,
        distinct: true
      });
      count = result.count;
      properties = result.rows;
    } catch (queryError: any) {
      console.warn('Search query with amenities failed, retrying without:', queryError.message);
      // Fallback: remove amenities include
      const fallbackInclude = include.filter((inc: any) => inc.as !== 'amenities');
      const result = await Property.findAndCountAll({
        where,
        include: fallbackInclude,
        order,
        limit: Math.min(Number(limit), 100),
        offset,
        distinct: true
      });
      count = result.count;
      properties = result.rows;
    }

    // Get average ratings for properties (non-critical, wrap in try/catch)
    const propertyIds = properties.map(p => p.id);
    let reviewStatsMap = new Map();
    try {
      if (propertyIds.length > 0) {
        const reviewStats = await PropertyReview.findAll({
          where: { property_id: { [Op.in]: propertyIds }, is_approved: true },
          attributes: [
            'property_id',
            [Property.sequelize!.fn('AVG', Property.sequelize!.col('overall_rating')), 'avg_rating'],
            [Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'review_count']
          ],
          group: ['property_id'],
          raw: true
        }) as any[];
        reviewStatsMap = new Map(reviewStats.map(r => [r.property_id, r]));
      }
    } catch (reviewError: any) {
      console.warn('Review stats fetch failed:', reviewError.message);
    }

    const viewer = (req as any).user;
    const propertiesWithRating = properties.map(property => {
      const stats = reviewStatsMap.get(property.id) || { avg_rating: 0, review_count: 0 };
      return shapePublicProperty(
        {
          ...property.toJSON(),
          rating: parseFloat(stats.avg_rating) || 0,
          review_count: parseInt(stats.review_count) || 0
        },
        viewer
      );
    });

    res.json({
      success: true,
      data: {
        properties: propertiesWithRating,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching properties:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch properties'
    });
  }
};

/**
 * Get single property by ID or slug
 */
export const getPropertyById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const where: any = {};
    // Check if id is UUID or slug
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(id)) {
      where.id = id;
    } else {
      where.property_slug = id;
    }
    where.status = 'active';

    let property: any = null;

    // Try full query with associations
    try {
      property = await Property.findOne({
        where,
        include: [
          {
            model: PropertyOwner,
            as: 'owner',
            attributes: ['id', 'user_id', 'owner_name', 'owner_type', 'phone', 'whatsapp_number', 'email', 'is_verified', 
                         'rating', 'total_reviews', 'response_rate', 'response_time_hours', 
                         'profile_image', 'bio', 'languages']
          },
          {
            model: Room,
            as: 'rooms',
            where: { is_available: true },
            required: false,
            order: [['rent_per_bed', 'ASC']]
          },
          {
            model: PropertyImage,
            as: 'images',
            order: [['display_order', 'ASC']]
          },
          {
            model: Amenity,
            as: 'amenities',
            through: { attributes: [] }
          }
        ]
      });
    } catch (includeError: any) {
      console.warn('Property query with includes failed, trying simple query:', includeError.message);
      // Fallback: fetch property without associations that might be missing
      property = await Property.findOne({
        where,
        include: [
          {
            model: PropertyOwner,
            as: 'owner',
            attributes: ['id', 'user_id', 'owner_name', 'owner_type', 'phone', 'whatsapp_number', 'email', 'is_verified', 
                         'rating', 'total_reviews', 'response_rate', 'response_time_hours', 
                         'profile_image', 'bio', 'languages']
          },
          {
            model: Room,
            as: 'rooms',
            required: false,
          },
          {
            model: PropertyImage,
            as: 'images',
          },
          {
            model: Amenity,
            as: 'amenities',
            through: { attributes: [] }
          }
        ]
      });
    }

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Increment view count (non-blocking, don't fail if this errors)
    property.increment('views_count').catch((e: any) => console.warn('View count increment failed:', e.message));

    // Get reviews (wrapped in try/catch so it doesn't crash the endpoint)
    let reviews: any[] = [];
    let ratingStats: any = null;
    try {
      reviews = await PropertyReview.findAll({
        where: { property_id: property.id, is_approved: true },
        order: [['created_at', 'DESC']],
        limit: 10
      });

      // Calculate rating stats
      ratingStats = await PropertyReview.findOne({
        where: { property_id: property.id, is_approved: true },
        attributes: [
          [Property.sequelize!.fn('AVG', Property.sequelize!.col('overall_rating')), 'avg_rating'],
          [Property.sequelize!.fn('AVG', Property.sequelize!.col('cleanliness_rating')), 'avg_cleanliness'],
          [Property.sequelize!.fn('AVG', Property.sequelize!.col('food_rating')), 'avg_food'],
          [Property.sequelize!.fn('AVG', Property.sequelize!.col('location_rating')), 'avg_location'],
          [Property.sequelize!.fn('AVG', Property.sequelize!.col('value_rating')), 'avg_value'],
          [Property.sequelize!.fn('AVG', Property.sequelize!.col('safety_rating')), 'avg_safety'],
          [Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'total_reviews']
        ],
        raw: true
      }) as any;
    } catch (reviewError: any) {
      console.warn('Reviews/ratings fetch failed:', reviewError.message);
    }

    const viewer = (req as any).user;
    res.json({
      success: true,
      data: {
        property: shapePublicProperty(property, viewer),
        reviews: reviews.map((rev: any) => shapePublicPropertyReview(rev, viewer)),
        ratingStats: {
          overall: parseFloat(ratingStats?.avg_rating) || 0,
          cleanliness: parseFloat(ratingStats?.avg_cleanliness) || 0,
          food: parseFloat(ratingStats?.avg_food) || 0,
          location: parseFloat(ratingStats?.avg_location) || 0,
          value: parseFloat(ratingStats?.avg_value) || 0,
          safety: parseFloat(ratingStats?.avg_safety) || 0,
          totalReviews: parseInt(ratingStats?.total_reviews) || 0
        }
      }
    });
  } catch (error) {
    console.error('Error fetching property:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch property'
    });
  }
};

/**
 * Create new property
 */
export const createProperty = async (req: Request, res: Response) => {
  try {
    const {
      owner_id,
      property_name,
      property_type,
      gender_preference,
      description,
      highlights,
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
      amenities
    } = req.body;

    // Verify owner exists
    const owner = await PropertyOwner.findByPk(owner_id);
    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Property owner not found'
      });
    }

    // Create property
    const property = await Property.create({
      owner_id,
      property_name,
      property_type: property_type || 'pg',
      gender_preference: gender_preference || 'coed',
      description,
      highlights: highlights ? JSON.stringify(highlights) : undefined,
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
      nearby_colleges: nearby_colleges ? JSON.stringify(nearby_colleges) : undefined,
      nearby_metro,
      metro_distance_km,
      nearby_bus_stand,
      nearby_railway,
      min_rent,
      max_rent,
      security_deposit: security_deposit || 0,
      maintenance_charges: maintenance_charges || 0,
      electricity_charges: electricity_charges || 'extra',
      water_charges: water_charges || 'included',
      notice_period_days: notice_period_days || 30,
      total_rooms: total_rooms || 1,
      available_rooms: available_rooms || total_rooms || 1,
      total_beds: total_beds || 1,
      available_beds: available_beds || total_beds || 1,
      total_floors: total_floors || 1,
      gate_closing_time,
      visitor_allowed: visitor_allowed !== false,
      opposite_gender_allowed: opposite_gender_allowed || false,
      food_available: food_available || false,
      food_type: food_type || 'veg',
      meals_provided: meals_provided ? JSON.stringify(meals_provided) : undefined,
      food_charges: food_charges || 0,
      food_optional: food_optional !== false,
      // Default to 'active' so properties are immediately visible
      // Admin can later change status if needed
      status: 'active',
      is_verified: false
    });

    // Add amenities if provided
    if (amenities && Array.isArray(amenities) && amenities.length > 0) {
      const amenityRecords = await Amenity.findAll({
        where: { id: { [Op.in]: amenities } }
      });
      await (property as any).setAmenities(amenityRecords);
    }

    // Update owner's property count
    await owner.increment('total_properties');

    // Fetch complete property with associations
    const createdProperty = await Property.findByPk(property.id, {
      include: [
        { model: PropertyOwner, as: 'owner' },
        { model: Amenity, as: 'amenities', through: { attributes: [] } }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: createdProperty
    });
  } catch (error) {
    console.error('Error creating property:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create property'
    });
  }
};

/**
 * Update property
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

    // Handle JSON fields
    if (updateData.highlights && Array.isArray(updateData.highlights)) {
      updateData.highlights = JSON.stringify(updateData.highlights);
    }
    if (updateData.nearby_colleges && Array.isArray(updateData.nearby_colleges)) {
      updateData.nearby_colleges = JSON.stringify(updateData.nearby_colleges);
    }
    if (updateData.meals_provided && typeof updateData.meals_provided === 'object') {
      updateData.meals_provided = JSON.stringify(updateData.meals_provided);
    }

    if (updateData.gate_closing_time === '') {
      updateData.gate_closing_time = null;
    }
    if (updateData.visitor_timing === '') {
      updateData.visitor_timing = null;
    }

    // ─── CRITICAL: Extract amenities BEFORE property.update() ──────────────────
    // Sequelize's .update() will fail if we pass 'amenities' as a DB column
    // (it doesn't exist on the properties table — it's a junction table relation).
    const amenityNames: string[] | undefined = Array.isArray(updateData.amenities)
      ? updateData.amenities
      : undefined;
    delete updateData.amenities;   // remove from update payload

    await property.update(updateData);

    // ─── Update amenities via junction table ────────────────────────────────────
    if (amenityNames !== undefined) {
      console.log('[updateProperty] amenityNames received:', amenityNames);
      let amenityRecords: Amenity[] = [];
      if (amenityNames.length > 0) {
        const normalised = amenityNames.map((a: string) => a.toLowerCase().replace(/\s+/g, '_'));
        amenityRecords = await Amenity.findAll({
          where: { name: { [Op.in]: normalised } }
        });
        console.log(`[updateProperty] Found ${amenityRecords.length} amenity records for names:`, normalised);
      }
      await (property as any).setAmenities(amenityRecords);
      console.log('[updateProperty] setAmenities done.');
    }

    const updatedProperty = await Property.findByPk(id, {
      include: [
        { model: PropertyOwner, as: 'owner' },
        { model: Amenity, as: 'amenities', through: { attributes: [] } },
        { model: PropertyImage, as: 'images' }
      ]
    });

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: updatedProperty
    });
  } catch (error) {
    console.error('Error updating property:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update property'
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

    // Soft delete - set status to inactive
    await property.update({ status: 'inactive' });

    // Update owner's property count
    const owner = await PropertyOwner.findByPk(property.owner_id);
    if (owner) {
      await owner.decrement('total_properties');
    }

    res.json({
      success: true,
      message: 'Property deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting property:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete property'
    });
  }
};

/**
 * Publish property (change status to active)
 */
export const publishProperty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const property = await Property.findByPk(id, {
      include: [{ model: PropertyImage, as: 'images' }]
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Validate property has required fields
    const images = (property as any).images || [];
    if (images.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Property must have at least one image before publishing'
      });
    }

    await property.update({ 
      status: 'active',
      listed_at: new Date()
    });

    res.json({
      success: true,
      message: 'Property published successfully',
      data: property
    });
  } catch (error) {
    console.error('Error publishing property:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to publish property'
    });
  }
};

/**
 * Get featured properties
 */
export const getFeaturedProperties = async (req: Request, res: Response) => {
  try {
    const { limit = 10, city } = req.query;
    const viewer = (req as any).user;

    const where: any = { 
      status: 'active', 
      is_featured: true 
    };

    if (city) {
      where.city = { [Op.iLike]: `%${city}%` };
    }

    const properties = await Property.findAll({
      where,
      include: [
        {
          model: PropertyOwner,
          as: 'owner',
          attributes: ['id', 'user_id', 'owner_name', 'is_verified', 'rating', 'response_rate'],
          required: false
        },
        {
          model: PropertyImage,
          as: 'images',
          attributes: ['id', 'image_url', 'thumbnail_url', 'is_primary'],
          separate: true,
          limit: 1,
          where: { is_primary: true },
          required: false
        },
        {
          model: Amenity,
          as: 'amenities',
          attributes: ['id', 'name', 'display_name', 'icon'],
          through: { attributes: [] },
          required: false
        }
      ],
      order: [['views_count', 'DESC']],
      limit: Number(limit)
    });

    const shapedProperties = properties.map((prop) => {
      const shaped = shapePublicProperty(prop, viewer);
      if (Array.isArray(shaped.amenities) && shaped.amenities.length > 5) {
        shaped.amenities = shaped.amenities.slice(0, 5);
      }
      return shaped;
    });

    res.json({
      success: true,
      data: shapedProperties
    });
  } catch (error) {
    console.error('Error fetching featured properties:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured properties'
    });
  }
};

/**
 * Get popular cities with property counts
 */
export const getPopularCities = async (req: Request, res: Response) => {
  try {
    const cities = await Property.findAll({
      where: { status: 'active' },
      attributes: [
        'city',
        'state',
        [Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'property_count'],
        [Property.sequelize!.fn('MIN', Property.sequelize!.col('min_rent')), 'starting_from']
      ],
      group: ['city', 'state'],
      order: [[Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'DESC']],
      limit: 20,
      raw: true
    });

    res.json({
      success: true,
      data: cities
    });
  } catch (error) {
    console.error('Error fetching popular cities:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular cities'
    });
  }
};

/**
 * Get direct PG owner contact details for authenticated inquirers, the property owner, or admins.
 * Kept strictly off public GET /properties/:id so contact phone/WhatsApp/email are never scraped publicly.
 */
export const getPropertyOwnerContact = async (req: Request, res: Response) => {
  try {
    const viewer = (req as any).user;
    if (!viewer?.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required to view owner contact details',
      });
    }

    const { id } = req.params;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const where: any = uuidRegex.test(id) ? { id } : { property_slug: id };

    const property: any = await Property.findOne({
      where: { ...where, status: 'active' },
      include: [
        {
          model: PropertyOwner,
          as: 'owner',
          attributes: ['id', 'user_id', 'owner_name', 'owner_type', 'phone', 'whatsapp_number', 'email'],
        },
      ],
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
      });
    }

    const owner = property.owner;
    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Owner contact details not available',
      });
    }

    const isOwnerOrAdmin = isPrivilegedAccommodationViewer(viewer, owner.user_id);
    const existingInquiry = isOwnerOrAdmin
      ? null
      : await PropertyInquiry.findOne({
          where: { property_id: property.id, student_id: viewer.userId },
          attributes: ['id', 'status'],
        });

    if (!isOwnerOrAdmin && !existingInquiry) {
      return res.status(403).json({
        success: false,
        code: 'INQUIRY_REQUIRED',
        message: 'Send an inquiry first to unlock direct owner phone and WhatsApp details.',
      });
    }

    return res.json({
      success: true,
      data: {
        owner_name: owner.owner_name,
        owner_type: owner.owner_type,
        phone: owner.phone || null,
        whatsapp_number: owner.whatsapp_number || owner.phone || null,
        email: owner.email || null,
        hasInquired: true,
      },
    });
  } catch (error) {
    console.error('Error fetching property owner contact:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch owner contact details',
    });
  }
};
