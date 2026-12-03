import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { PropertyInquiry, Property, PropertyOwner, SavedProperty, PropertyReview } from '../models';
import { shapePublicOwnerInquiry, shapePublicPropertyReview, isAccommodationAdmin } from '../utils/publicPiiSanitizer';
import { normalizeReportPayload, validateUgcText } from '../utils/ugcModeration';

// ============================================
// INQUIRY CONTROLLERS
// ============================================

/**
 * Create property inquiry
 */
export const createInquiry = async (req: Request, res: Response) => {
  try {
    const {
      property_id,
      student_id,
      guest_name,
      guest_email,
      guest_phone,
      inquiry_type,
      preferred_visit_date,
      preferred_time_slot,
      message,
      source
    } = req.body;

    // Validate property exists (include owner so authenticated inquirer unlocks direct contact immediately)
    const property: any = await Property.findOne({
      where: { id: property_id, status: 'active' },
      include: [
        {
          model: PropertyOwner,
          as: 'owner',
          attributes: ['id', 'owner_name', 'owner_type', 'phone', 'whatsapp_number', 'email'],
        },
      ],
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    const effectiveStudentId = (req as any).user?.userId || student_id;

    const inquiry = await PropertyInquiry.create({
      property_id,
      student_id: effectiveStudentId,
      guest_name,
      guest_email,
      guest_phone,
      inquiry_type: inquiry_type || 'information',
      preferred_visit_date: preferred_visit_date ? new Date(preferred_visit_date) : undefined,
      preferred_time_slot,
      message,
      source: source || 'website'
    });

    // Increment property inquiry count
    await property.increment('inquiries_count');

    const owner = property.owner;
    const ownerContact = owner
      ? {
          owner_name: owner.owner_name,
          owner_type: owner.owner_type,
          phone: owner.phone || null,
          whatsapp_number: owner.whatsapp_number || owner.phone || null,
          email: owner.email || null,
          hasInquired: true,
        }
      : null;

    res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully',
      data: {
        ...inquiry.toJSON(),
        owner_contact: ownerContact,
      }
    });
  } catch (error) {
    console.error('Error creating inquiry:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit inquiry'
    });
  }
};

/**
 * Get student's inquiries
 */
export const getStudentInquiries = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const { count, rows: inquiries } = await PropertyInquiry.findAndCountAll({
      where: { student_id: studentId },
      include: [
        {
          model: Property,
          as: 'property',
          attributes: ['id', 'property_name', 'property_slug', 'city', 'locality']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: {
        inquiries,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching student inquiries:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch inquiries'
    });
  }
};

/**
 * Get owner's inquiries
 */
export const getOwnerInquiries = async (req: Request, res: Response) => {
  try {
    const { ownerId } = req.params;
    const { status, page = 1, limit = 20 } = req.query;
    const viewer = (req as any).user;

    const ownerRecord = await PropertyOwner.findByPk(ownerId, {
      attributes: ['id', 'user_id']
    });

    // Get owner's property IDs
    const properties = await Property.findAll({
      where: { owner_id: ownerId },
      attributes: ['id']
    });

    const propertyIds = properties.map(p => p.id);

    const where: any = { property_id: { [Op.in]: propertyIds } };
    if (status) where.status = status;

    const { count, rows: inquiries } = await PropertyInquiry.findAndCountAll({
      where,
      include: [
        {
          model: Property,
          as: 'property',
          attributes: ['id', 'property_name', 'city']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    const ownerUserId = ownerRecord?.get?.('user_id') ?? (ownerRecord as any)?.user_id ?? null;
    const shapedInquiries = inquiries.map((inq) =>
      shapePublicOwnerInquiry(inq, viewer, ownerUserId)
    );

    res.json({
      success: true,
      data: {
        inquiries: shapedInquiries,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching owner inquiries:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch inquiries'
    });
  }
};

/**
 * Respond to inquiry (owner)
 */
export const respondToInquiry = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { owner_response, status, scheduled_visit_datetime } = req.body;

    const inquiry = await PropertyInquiry.findByPk(id);
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    await inquiry.update({
      owner_response,
      status: status || 'responded',
      responded_at: new Date(),
      scheduled_visit_datetime: scheduled_visit_datetime ? new Date(scheduled_visit_datetime) : undefined
    });

    res.json({
      success: true,
      message: 'Response sent successfully',
      data: inquiry
    });
  } catch (error) {
    console.error('Error responding to inquiry:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to respond'
    });
  }
};

/**
 * Delete inquiry (owner deletes from their dashboard)
 */
export const deleteInquiry = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const inquiry = await PropertyInquiry.findByPk(id);
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    await inquiry.destroy();

    res.json({ success: true, message: 'Inquiry deleted successfully' });
  } catch (error) {
    console.error('Error deleting inquiry:', error);
    res.status(500).json({ success: false, message: 'Failed to delete inquiry' });
  }
};

// ============================================
// WISHLIST CONTROLLERS
// ============================================

/**
 * Add to wishlist
 */
export const addToWishlist = async (req: Request, res: Response) => {
  try {
    const { student_id, property_id, notes } = req.body;

    // Check if already saved
    const existing = await SavedProperty.findOne({
      where: { student_id, property_id }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Property already in wishlist'
      });
    }

    const saved = await SavedProperty.create({
      student_id,
      property_id,
      notes
    });

    // Increment wishlist count
    await Property.increment('wishlist_count', {
      where: { id: property_id }
    });

    res.status(201).json({
      success: true,
      message: 'Added to wishlist',
      data: saved
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add to wishlist'
    });
  }
};

/**
 * Remove from wishlist
 */
export const removeFromWishlist = async (req: Request, res: Response) => {
  try {
    const { studentId, propertyId } = req.params;

    const deleted = await SavedProperty.destroy({
      where: { student_id: studentId, property_id: propertyId }
    });

    if (deleted === 0) {
      return res.status(404).json({
        success: false,
        message: 'Not found in wishlist'
      });
    }

    // Decrement wishlist count
    await Property.decrement('wishlist_count', {
      where: { id: propertyId }
    });

    res.json({
      success: true,
      message: 'Removed from wishlist'
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove from wishlist'
    });
  }
};

/**
 * Get user's wishlist
 */
export const getWishlist = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const { count, rows: saved } = await SavedProperty.findAndCountAll({
      where: { student_id: studentId },
      include: [
        {
          model: Property,
          as: 'property',
          where: { status: 'active' },
          include: [
            {
              model: PropertyOwner,
              as: 'owner',
              attributes: ['id', 'owner_name', 'is_verified']
            }
          ]
        }
      ],
      order: [['saved_at', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: {
        wishlist: saved,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wishlist'
    });
  }
};

/**
 * Check if property is in wishlist
 */
export const checkWishlist = async (req: Request, res: Response) => {
  try {
    const { studentId, propertyId } = req.params;

    const saved = await SavedProperty.findOne({
      where: { student_id: studentId, property_id: propertyId }
    });

    res.json({
      success: true,
      data: {
        is_saved: !!saved
      }
    });
  } catch (error) {
    console.error('Error checking wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check wishlist'
    });
  }
};

// ============================================
// REVIEW CONTROLLERS
// ============================================

/**
 * Create property review
 */
export const createReview = async (req: Request, res: Response) => {
  try {
    const {
      property_id,
      student_id,
      booking_id,
      overall_rating,
      cleanliness_rating,
      food_rating,
      location_rating,
      value_rating,
      safety_rating,
      amenities_rating,
      owner_rating,
      review_title,
      review_text,
      pros,
      cons,
      stay_duration_months,
      stayed_from,
      stayed_until
    } = req.body;

    // Check if user already reviewed this property
    const existing = await PropertyReview.findOne({
      where: { property_id, student_id }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this property'
      });
    }

    for (const [label, val] of [
      ['Review title', review_title],
      ['Review text', review_text],
      ['Pros', pros],
      ['Cons', cons],
    ] as Array<[string, unknown]>) {
      if (val) {
        const check = validateUgcText(val, label, { minLength: 3, maxUrls: 0 });
        if (!check.ok) {
          return res.status(400).json({ success: false, message: check.reason });
        }
      }
    }

    const review = await PropertyReview.create({
      property_id,
      student_id,
      booking_id,
      overall_rating,
      cleanliness_rating,
      food_rating,
      location_rating,
      value_rating,
      safety_rating,
      amenities_rating,
      owner_rating,
      review_title,
      review_text,
      pros,
      cons,
      stay_duration_months,
      stayed_from: stayed_from ? new Date(stayed_from) : undefined,
      stayed_until: stayed_until ? new Date(stayed_until) : undefined,
      is_verified_stay: !!booking_id,
      is_approved: true  // Auto-approve reviews — no manual moderation needed
    });

    // Update property owner's review count
    const property = await Property.findByPk(property_id, {
      include: [{ model: PropertyOwner, as: 'owner' }]
    });

    if (property) {
      const owner = (property as any).owner;
      if (owner) {
        await owner.increment('total_reviews');
        
        // Recalculate owner rating
        const avgRating = await PropertyReview.findOne({
          where: { 
            property_id: { [Op.in]: await Property.findAll({ 
              where: { owner_id: owner.id },
              attributes: ['id']
            }).then(props => props.map(p => p.id)) }
          },
          attributes: [
            [Property.sequelize!.fn('AVG', Property.sequelize!.col('overall_rating')), 'avg']
          ],
          raw: true
        }) as any;

        if (avgRating?.avg) {
          await owner.update({ rating: parseFloat(avgRating.avg).toFixed(1) });
        }
      }
    }

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review
    });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit review'
    });
  }
};

/**
 * Get property reviews
 */
export const getPropertyReviews = async (req: Request, res: Response) => {
  try {
    const { propertyId } = req.params;
    const { page = 1, limit = 10, sort_by = 'created_at' } = req.query;
    const viewer = (req as any).user;

    const order: any = [];
    if (sort_by === 'helpful') {
      order.push(['helpful_count', 'DESC']);
    } else if (sort_by === 'rating_high') {
      order.push(['overall_rating', 'DESC']);
    } else if (sort_by === 'rating_low') {
      order.push(['overall_rating', 'ASC']);
    }
    order.push(['created_at', 'DESC']);

    const reviewWhere: any = { property_id: propertyId };
    if (!isAccommodationAdmin(viewer)) {
      reviewWhere.is_approved = true;
    }

    const { count, rows: reviews } = await PropertyReview.findAndCountAll({
      where: reviewWhere,
      order,
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    const shapedReviews = reviews.map((rev) => shapePublicPropertyReview(rev, viewer));

    res.json({
      success: true,
      data: {
        reviews: shapedReviews,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews'
    });
  }
};

/**
 * Mark review as helpful
 */
export const markReviewHelpful = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { helpful } = req.body; // true or false

    const review = await PropertyReview.findByPk(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (helpful) {
      await review.increment('helpful_count');
    } else {
      await review.increment('not_helpful_count');
    }

    res.json({
      success: true,
      message: 'Thank you for your feedback'
    });
  } catch (error) {
    console.error('Error marking review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark review'
    });
  }
};

/**
 * Owner respond to review
 */
export const respondToReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { owner_response } = req.body;

    const review = await PropertyReview.findByPk(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    await review.update({
      owner_response,
      owner_responded_at: new Date()
    });

    res.json({
      success: true,
      message: 'Response added successfully',
      data: review
    });
  } catch (error) {
    console.error('Error responding to review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to respond to review'
    });
  }
};

/**
 * Update review (only by review owner)
 */
export const updateReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      student_id,
      overall_rating,
      cleanliness_rating,
      location_rating,
      value_rating,
      safety_rating,
      amenities_rating,
      food_rating,
      review_text,
    } = req.body;

    if (!student_id) {
      return res.status(400).json({ success: false, message: 'Student ID is required' });
    }

    const review = await PropertyReview.findByPk(id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Only the reviewer can edit their own review
    if (review.student_id !== student_id) {
      return res.status(403).json({ success: false, message: 'You are not authorized to edit this review' });
    }

    await review.update({
      overall_rating: overall_rating ?? review.overall_rating,
      cleanliness_rating: cleanliness_rating ?? review.cleanliness_rating,
      location_rating: location_rating ?? review.location_rating,
      value_rating: value_rating ?? review.value_rating,
      safety_rating: safety_rating ?? review.safety_rating,
      amenities_rating: amenities_rating ?? review.amenities_rating,
      food_rating: food_rating ?? review.food_rating,
      review_text: review_text ?? review.review_text,
    });

    res.json({ success: true, message: 'Review updated successfully', data: review });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ success: false, message: 'Failed to update review' });
  }
};

/**
 * Delete review (only by review owner)
 */
export const deleteReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { student_id } = req.body;

    if (!student_id) {
      return res.status(400).json({
        success: false,
        message: 'Student ID is required'
      });
    }

    const review = await PropertyReview.findByPk(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if the student is the owner of the review
    if (review.student_id !== student_id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this review'
      });
    }

    // Store property_id before deletion for updating counts
    const propertyId = review.property_id;

    // Delete the review
    await review.destroy();

    // Update property review stats
    const property = await Property.findByPk(propertyId, {
      include: [{ model: PropertyOwner, as: 'owner' }]
    });

    if (property) {
      const owner = (property as any).owner;
      if (owner) {
        await owner.decrement('total_reviews');
        
        // Recalculate owner rating
        const avgRating = await PropertyReview.findOne({
          where: { 
            property_id: { [Op.in]: await Property.findAll({ 
              where: { owner_id: owner.id },
              attributes: ['id']
            }).then(props => props.map(p => p.id)) }
          },
          attributes: [
            [Property.sequelize!.fn('AVG', Property.sequelize!.col('overall_rating')), 'avg']
          ],
          raw: true
        }) as any;

        if (avgRating?.avg) {
          await owner.update({ rating: parseFloat(avgRating.avg).toFixed(1) });
        } else {
          await owner.update({ rating: 0 });
        }
      }
    }

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete review'
    });
  }
};

/**
 * Get user's reviews
 */
export const getUserReviews = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const { count, rows: reviews } = await PropertyReview.findAndCountAll({
      where: { student_id: studentId },
      include: [
        {
          model: Property,
          as: 'property',
          attributes: ['id', 'property_name', 'property_slug', 'city', 'locality']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews'
    });
  }
};

/**
 * Report a property review for moderation
 */
export const reportReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const parsed = normalizeReportPayload(req.body || {});
    if (!parsed.ok) {
      return res.status(400).json({ success: false, message: parsed.error });
    }

    const review = await PropertyReview.findByPk(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    console.warn('[UGC_REPORT][property_review]', {
      reviewId: id,
      reason: parsed.reason,
      details: parsed.details,
      reporterIp: req.ip,
    });

    return res.status(202).json({
      success: true,
      message: 'Review report submitted for moderation review.',
    });
  } catch (error) {
    console.error('Error reporting review:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit report',
    });
  }
};
