import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { PropertyOwner, Property, PropertyImage } from '../models';
import { shapePublicPropertyOwner, shapePublicProperty } from '../utils/publicPiiSanitizer';

/**
 * Register as property owner
 */
export const registerOwner = async (req: Request, res: Response) => {
  try {
    const {
      user_id,
      owner_name,
      owner_type,
      company_name,
      phone,
      alternate_phone,
      email,
      whatsapp_number,
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      aadhar_number,
      pan_number,
      bio,
      languages
    } = req.body;

    // Check if email or phone already exists
    const orConditions: any[] = [];
    if (email) orConditions.push({ email });
    if (phone) orConditions.push({ phone });

    if (orConditions.length > 0) {
      const existing = await PropertyOwner.findOne({
        where: { [Op.or]: orConditions }
      });

      if (existing) {
        // If it's the same user, return the existing record instead of error
        if (existing.user_id === user_id) {
          return res.json({
            success: true,
            message: 'Owner profile already exists',
            data: existing
          });
        }
        return res.status(400).json({
          success: false,
          message: 'An owner with this email or phone already exists'
        });
      }
    }

    const owner = await PropertyOwner.create({
      user_id,
      owner_name,
      owner_type: owner_type || 'individual',
      company_name,
      phone,
      alternate_phone,
      email,
      whatsapp_number: whatsapp_number || phone,
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      aadhar_number,
      pan_number,
      bio,
      languages: languages ? JSON.stringify(languages) : undefined
    });

    res.status(201).json({
      success: true,
      message: 'Owner registered successfully',
      data: owner
    });
  } catch (error) {
    console.error('Error registering owner:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register owner'
    });
  }
};

/**
 * Get owner profile
 */
export const getOwnerProfile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const viewer = (req as any).user;

    const owner = await PropertyOwner.findByPk(id, {
      include: [
        {
          model: Property,
          as: 'properties',
          where: { status: 'active' },
          required: false,
          include: [
            {
              model: PropertyImage,
              as: 'images',
              separate: true,
              limit: 1,
              where: { is_primary: true },
              required: false
            }
          ]
        }
      ]
    });

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Owner not found'
      });
    }

    const shapedOwner = shapePublicPropertyOwner(owner, viewer, 'profile');
    if (Array.isArray(shapedOwner.properties)) {
      const ownerUserId = (owner as any).user_id;
      shapedOwner.properties = shapedOwner.properties.map((p: any) =>
        shapePublicProperty({ ...p, owner: { user_id: ownerUserId } }, viewer)
      ).map(({ owner: _dropSyntheticOwner, ...rest }: any) => rest);
    }

    res.json({
      success: true,
      data: shapedOwner
    });
  } catch (error) {
    console.error('Error fetching owner profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch owner profile'
    });
  }
};

/**
 * Update owner profile
 */
export const updateOwnerProfile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const owner = await PropertyOwner.findByPk(id);
    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Owner not found'
      });
    }

    // Handle languages array
    if (updateData.languages && Array.isArray(updateData.languages)) {
      updateData.languages = JSON.stringify(updateData.languages);
    }

    await owner.update(updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: owner
    });
  } catch (error) {
    console.error('Error updating owner profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

/**
 * Get owner dashboard stats
 */
export const getOwnerDashboard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const owner = await PropertyOwner.findByPk(id);
    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Owner not found'
      });
    }

    // Get properties with stats
    const properties = await Property.findAll({
      where: { owner_id: id },
      attributes: [
        'id', 'property_name', 'status', 'views_count', 'inquiries_count', 
        'bookings_count', 'available_beds', 'total_beds', 'min_rent', 'city'
      ]
    });

    // Calculate stats
    const stats = {
      total_properties: properties.length,
      active_properties: properties.filter(p => p.status === 'active').length,
      draft_properties: properties.filter(p => p.status === 'draft').length,
      total_views: properties.reduce((sum, p) => sum + p.views_count, 0),
      total_inquiries: properties.reduce((sum, p) => sum + p.inquiries_count, 0),
      total_bookings: properties.reduce((sum, p) => sum + p.bookings_count, 0),
      total_beds: properties.reduce((sum, p) => sum + p.total_beds, 0),
      available_beds: properties.reduce((sum, p) => sum + p.available_beds, 0),
      occupancy_rate: 0
    };

    if (stats.total_beds > 0) {
      stats.occupancy_rate = Math.round(
        ((stats.total_beds - stats.available_beds) / stats.total_beds) * 100
      );
    }

    // Update last active
    await owner.update({ last_active_at: new Date() });

    res.json({
      success: true,
      data: {
        owner: {
          id: owner.id,
          name: owner.owner_name,
          email: owner.email,
          phone: owner.phone,
          is_verified: owner.is_verified,
          subscription_plan: owner.subscription_plan,
          rating: owner.rating,
          total_reviews: owner.total_reviews
        },
        stats,
        properties
      }
    });
  } catch (error) {
    console.error('Error fetching owner dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard'
    });
  }
};

/**
 * Get owner's properties
 */
export const getOwnerProperties = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, page = 1, limit = 20 } = req.query;

    const where: any = { owner_id: id };
    if (status) where.status = status;

    const { count, rows: properties } = await Property.findAndCountAll({
      where,
      include: [
        {
          model: PropertyImage,
          as: 'images',
          limit: 1,
          order: [['is_primary', 'DESC']]
        }
      ],
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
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
    console.error('Error fetching owner properties:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch properties'
    });
  }
};

/**
 * Submit verification documents
 */
export const submitVerification = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { aadhar_number, pan_number, gst_number } = req.body;

    const owner = await PropertyOwner.findByPk(id);
    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Owner not found'
      });
    }

    await owner.update({
      aadhar_number,
      pan_number,
      gst_number,
      verification_status: 'pending'
    });

    res.json({
      success: true,
      message: 'Verification documents submitted. We will review and verify within 24-48 hours.',
      data: {
        verification_status: 'pending'
      }
    });
  } catch (error) {
    console.error('Error submitting verification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit verification'
    });
  }
};

/**
 * Get owner by user ID (auto-creates if not found)
 */
export const getOwnerByUserId = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    let owner = await PropertyOwner.findOne({
      where: { user_id: userId }
    });

    if (!owner) {
      // Auto-create a PropertyOwner record if user info is provided via query params
      const { name, email, phone } = req.query;
      if (name || email) {
        try {
          owner = await PropertyOwner.create({
            user_id: userId,
            owner_name: (name as string) || (email as string) || 'Owner',
            email: (email as string) || '',
            phone: (phone as string) || '0000000000',
            owner_type: 'individual',
          });
        } catch (createError: any) {
          console.error('Auto-create owner failed:', createError);
          // If creation fails (e.g. duplicate), try to find by user_id again
          owner = await PropertyOwner.findOne({ where: { user_id: userId } });
        }
      }

      if (!owner) {
        return res.status(404).json({
          success: false,
          message: 'Owner profile not found for this user'
        });
      }
    }

    res.json({
      success: true,
      data: owner
    });
  } catch (error) {
    console.error('Error fetching owner by user ID:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch owner'
    });
  }
};
