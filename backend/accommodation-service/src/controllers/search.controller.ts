import { Request, Response } from 'express';
import { Op, fn, col } from 'sequelize';
import { Property, PropertyOwner, PropertyImage, Amenity, Room, PropertyReview } from '../models';
import { shapePublicProperty } from '../utils/publicPiiSanitizer';

/**
 * Advanced search with multiple filters and geo-location
 */
export const searchProperties = async (req: Request, res: Response) => {
  try {
    const {
      // Text search
      q,
      keyword,
      
      // Location
      city,
      state,
      locality,
      pincode,
      latitude,
      longitude,
      radius = 5, // km
      
      // College proximity
      college_id,
      college_name,
      
      // Property filters
      property_type,
      gender,
      occupancy,
      
      // Price
      min_rent,
      max_rent,
      
      // Amenities
      amenities,
      
      // Features
      food_available,
      attached_bathroom,
      ac,
      wifi,
      
      // Quality
      min_rating,
      verified_only,
      
      // Availability
      available_from,
      beds_needed,
      
      // Pagination & Sorting
      page = 1,
      limit = 20,
      sort_by = 'relevance',
      sort_order = 'DESC'
    } = req.query;

    const where: any = { status: 'active' };
    const having: any = {};

    // Text search
    if (q || keyword) {
      const searchTerm = q || keyword;
      where[Op.or] = [
        { property_name: { [Op.iLike]: `%${searchTerm}%` } },
        { description: { [Op.iLike]: `%${searchTerm}%` } },
        { locality: { [Op.iLike]: `%${searchTerm}%` } },
        { city: { [Op.iLike]: `%${searchTerm}%` } },
        { landmark: { [Op.iLike]: `%${searchTerm}%` } }
      ];
    }

    // Location filters
    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (state) where.state = { [Op.iLike]: `%${state}%` };
    if (locality) where.locality = { [Op.iLike]: `%${locality}%` };
    if (pincode) where.pincode = pincode;

    // Property type
    if (property_type) {
      const types = String(property_type).split(',');
      where.property_type = { [Op.in]: types };
    }

    // Gender preference
    if (gender && gender !== 'all') {
      where.gender_preference = { [Op.in]: [gender, 'coed'] };
    }

    // Price range
    if (min_rent) {
      where.min_rent = { [Op.gte]: Number(min_rent) };
    }
    if (max_rent) {
      where.max_rent = { [Op.lte]: Number(max_rent) };
    }

    // Features
    if (food_available === 'true') where.food_available = true;
    if (verified_only === 'true') where.is_verified = true;

    // Availability
    if (available_from) {
      where.available_from = { [Op.lte]: new Date(String(available_from)) };
    }
    if (beds_needed) {
      where.available_beds = { [Op.gte]: Number(beds_needed) };
    }

    // Build includes
    // IMPORTANT: Use separate:true for HasMany includes to avoid the Sequelize bug where
    // limit inside an association + subQuery:false causes the outer LIMIT to be overridden,
    // returning only 1 row instead of all matching properties.
    const include: any[] = [
      {
        model: PropertyOwner,
        as: 'owner',
        attributes: ['id', 'user_id', 'owner_name', 'is_verified', 'rating', 'response_rate'],
        required: false
      },
      {
        model: PropertyImage,
        as: 'images',
        attributes: ['id', 'image_url', 'thumbnail_url', 'is_primary', 'display_order'],
        separate: true,  // Fetch images in a separate query - FIXES the limit:3 subQuery bug
        order: [['is_primary', 'DESC'], ['display_order', 'ASC']],
        required: false
      }
    ];

    // Amenity filter
    if (amenities) {
      const amenityList = String(amenities).split(',');
      include.push({
        model: Amenity,
        as: 'amenities',
        where: { name: { [Op.in]: amenityList } },
        through: { attributes: [] }
      });
    } else {
      include.push({
        model: Amenity,
        as: 'amenities',
        attributes: ['id', 'name', 'display_name', 'icon'],
        through: { attributes: [] },
        required: false
      });
    }

    // Quick amenity filters
    if (wifi === 'true' || attached_bathroom === 'true' || ac === 'true') {
      const quickAmenities: string[] = [];
      if (wifi === 'true') quickAmenities.push('wifi');
      if (attached_bathroom === 'true') quickAmenities.push('attached_bathroom');
      if (ac === 'true') quickAmenities.push('ac');
      
      // Only add if amenities filter not already applied
      if (!amenities && quickAmenities.length > 0) {
        include[include.length - 1] = {
          model: Amenity,
          as: 'amenities',
          where: { name: { [Op.in]: quickAmenities } },
          through: { attributes: [] }
        };
      }
    }

    // Room occupancy filter
    if (occupancy) {
      const occupancyTypes = String(occupancy).split(',');
      include.push({
        model: Room,
        as: 'rooms',
        where: { 
          room_type: { [Op.in]: occupancyTypes },
          is_available: true
        },
        required: true
      });
    }

    // Sorting
    let order: any[] = [['is_featured', 'DESC']];
    
    switch (sort_by) {
      case 'price_low':
        order.push(['min_rent', 'ASC']);
        break;
      case 'price_high':
        order.push(['min_rent', 'DESC']);
        break;
      case 'newest':
        order.push(['created_at', 'DESC']);
        break;
      case 'popular':
        order.push(['views_count', 'DESC']);
        break;
      case 'rating':
        // Will be handled after fetch
        break;
      default:
        order.push(['views_count', 'DESC']);
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: properties } = await Property.findAndCountAll({
      where,
      include,
      order,
      limit: Math.min(Number(limit), 100),
      offset,
      distinct: true
    });

    // Calculate distance if coordinates provided
    let propertiesWithDistance = properties.map(p => p.toJSON());
    
    if (latitude && longitude) {
      const lat = Number(latitude);
      const lng = Number(longitude);
      
      propertiesWithDistance = propertiesWithDistance
        .map(p => {
          if (p.latitude && p.longitude) {
            const distance = calculateDistance(lat, lng, Number(p.latitude), Number(p.longitude));
            return { ...p, distance_km: Math.round(distance * 10) / 10 };
          }
          return { ...p, distance_km: null };
        })
        .filter(p => {
          if (!radius || !p.distance_km) return true;
          return p.distance_km <= Number(radius);
        })
        .sort((a, b) => {
          if (sort_by === 'distance') {
            return (a.distance_km || 999) - (b.distance_km || 999);
          }
          return 0;
        });
    }

    // Calculate ratings for all properties
    const propertyIds = propertiesWithDistance.map(p => p.id);
    const reviewStats = await PropertyReview.findAll({
      where: { 
        property_id: { [Op.in]: propertyIds },
        is_approved: true
      },
      attributes: [
        'property_id',
        [fn('AVG', col('overall_rating')), 'avg_rating'],
        [fn('COUNT', col('id')), 'review_count']
      ],
      group: ['property_id'],
      raw: true
    });

    // Map ratings to properties
    const ratingMap = new Map<string, { rating: number; review_count: number }>();
    reviewStats.forEach((stat: any) => {
      ratingMap.set(stat.property_id, {
        rating: Number(stat.avg_rating) || 0,
        review_count: Number(stat.review_count) || 0
      });
    });

    const viewer = (req as any).user;

    // Add ratings to properties and apply public PII response shaping
    let propertiesWithRatings = propertiesWithDistance.map(p =>
      shapePublicProperty(
        {
          ...p,
          rating: ratingMap.get(p.id)?.rating || 0,
          review_count: ratingMap.get(p.id)?.review_count || 0
        },
        viewer
      )
    );

    // Sort by rating if requested
    if (sort_by === 'rating') {
      propertiesWithRatings.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    res.json({
      success: true,
      data: {
        properties: propertiesWithRatings,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        },
        filters_applied: {
          city,
          state,
          property_type,
          gender,
          min_rent,
          max_rent,
          amenities
        }
      }
    });
  } catch (error) {
    console.error('Error searching properties:', error);
    res.status(500).json({
      success: false,
      message: 'Search failed'
    });
  }
};

/**
 * Search properties near a college
 */
export const searchNearCollege = async (req: Request, res: Response) => {
  try {
    const { collegeId } = req.params;
    const { radius = 5, page = 1, limit = 20 } = req.query;
    const viewer = (req as any).user;

    // For now, search by college name in nearby_colleges field
    // In production, you'd integrate with college-service to get coordinates
    
    const where: any = {
      status: 'active',
      [Op.or]: [
        { nearby_colleges: { [Op.iLike]: `%${collegeId}%` } }
      ]
    };

    const properties = await Property.findAll({
      where,
      include: [
        {
          model: PropertyOwner,
          as: 'owner',
          attributes: ['id', 'user_id', 'owner_name', 'is_verified', 'rating']
        },
        {
          model: PropertyImage,
          as: 'images',
          separate: true,
          limit: 3,
          order: [['is_primary', 'DESC']]
        },
        {
          model: Amenity,
          as: 'amenities',
          through: { attributes: [] }
        }
      ],
      order: [['is_featured', 'DESC'], ['views_count', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    const shapedProperties = properties.map((p) => shapePublicProperty(p, viewer));

    res.json({
      success: true,
      data: {
        properties: shapedProperties,
        college_id: collegeId,
        radius_km: radius
      }
    });
  } catch (error) {
    console.error('Error searching near college:', error);
    res.status(500).json({
      success: false,
      message: 'Search failed'
    });
  }
};

/**
 * Get search suggestions (autocomplete)
 */
export const getSearchSuggestions = async (req: Request, res: Response) => {
  try {
    const { q, type = 'all' } = req.query;

    if (!q || String(q).length < 2) {
      return res.json({ success: true, data: [] });
    }

    const searchTerm = String(q);
    const suggestions: any[] = [];

    // City suggestions
    if (type === 'all' || type === 'city') {
      const cities = await Property.findAll({
        where: { 
          status: 'active',
          city: { [Op.iLike]: `%${searchTerm}%` }
        },
        attributes: [
          'city', 
          'state',
          [Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'count']
        ],
        group: ['city', 'state'],
        order: [[Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'DESC']],
        limit: 5,
        raw: true
      });

      cities.forEach((c: any) => {
        suggestions.push({
          type: 'city',
          text: c.city,
          subtitle: c.state,
          count: c.count
        });
      });
    }

    // Locality suggestions
    if (type === 'all' || type === 'locality') {
      const localities = await Property.findAll({
        where: { 
          status: 'active',
          locality: { [Op.iLike]: `%${searchTerm}%` }
        },
        attributes: [
          'locality',
          'city',
          [Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'count']
        ],
        group: ['locality', 'city'],
        order: [[Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'DESC']],
        limit: 5,
        raw: true
      });

      localities.forEach((l: any) => {
        if (l.locality) {
          suggestions.push({
            type: 'locality',
            text: l.locality,
            subtitle: l.city,
            count: l.count
          });
        }
      });
    }

    // Property name suggestions
    if (type === 'all' || type === 'property') {
      const properties = await Property.findAll({
        where: { 
          status: 'active',
          property_name: { [Op.iLike]: `%${searchTerm}%` }
        },
        attributes: ['id', 'property_name', 'property_slug', 'city', 'locality'],
        limit: 5
      });

      properties.forEach(p => {
        suggestions.push({
          type: 'property',
          text: p.property_name,
          subtitle: `${p.locality || ''}, ${p.city}`.replace(/^, /, ''),
          id: p.id,
          slug: p.property_slug
        });
      });
    }

    res.json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    console.error('Error getting suggestions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get suggestions'
    });
  }
};

/**
 * Get available filter options
 */
export const getFilterOptions = async (req: Request, res: Response) => {
  try {
    const { city, state } = req.query;

    const where: any = { status: 'active' };
    if (city) where.city = city;
    if (state) where.state = state;

    // Get distinct values for filters
    const [
      propertyTypes,
      priceRange,
      amenitiesList,
      localities
    ] = await Promise.all([
      // Property types with counts
      Property.findAll({
        where,
        attributes: [
          'property_type',
          [Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'count']
        ],
        group: ['property_type'],
        raw: true
      }),
      
      // Price range
      Property.findOne({
        where,
        attributes: [
          [Property.sequelize!.fn('MIN', Property.sequelize!.col('min_rent')), 'min'],
          [Property.sequelize!.fn('MAX', Property.sequelize!.col('max_rent')), 'max']
        ],
        raw: true
      }),
      
      // All amenities
      Amenity.findAll({
        where: { is_active: true },
        attributes: ['id', 'name', 'display_name', 'icon', 'category', 'is_popular'],
        order: [['display_order', 'ASC']]
      }),
      
      // Localities in the selected city/state
      city ? Property.findAll({
        where,
        attributes: [
          'locality',
          [Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'count']
        ],
        group: ['locality'],
        having: Property.sequelize!.where(
          Property.sequelize!.col('locality'),
          Op.not,
          null
        ),
        order: [[Property.sequelize!.fn('COUNT', Property.sequelize!.col('id')), 'DESC']],
        limit: 20,
        raw: true
      }) : []
    ]);

    res.json({
      success: true,
      data: {
        property_types: propertyTypes,
        price_range: priceRange,
        amenities: amenitiesList,
        localities,
        gender_options: [
          { value: 'male', label: 'Boys' },
          { value: 'female', label: 'Girls' },
          { value: 'coed', label: 'Co-ed' }
        ],
        occupancy_options: [
          { value: 'single', label: 'Single' },
          { value: 'sharing_2', label: '2 Sharing' },
          { value: 'sharing_3', label: '3 Sharing' },
          { value: 'sharing_4', label: '4+ Sharing' }
        ]
      }
    });
  } catch (error) {
    console.error('Error getting filter options:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get filter options'
    });
  }
};

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}
