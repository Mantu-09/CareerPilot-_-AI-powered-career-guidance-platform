import { Router } from 'express';
import CounselorProfile from '../models/CounselorProfile.model';
import CounselorReview from '../models/CounselorReview.model';
import { Op, fn, col } from 'sequelize';
import jwt, { JwtPayload } from 'jsonwebtoken';

const router = Router();

const getAuthUser = async (authHeader?: string): Promise<{ userId: string } | null> => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return null;
  }

  try {
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, secret) as JwtPayload & {
      userId?: string;
      id?: string;
    };
    const userId = decoded.userId || decoded.id;

    if (!userId) {
      return null;
    }

    const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
    const sessionResponse = await fetch(`${authServiceUrl}/api/v1/auth/session-status`, {
      headers: {
        Authorization: authHeader,
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!sessionResponse.ok) {
      return null;
    }

    return { userId };
  } catch {
    return null;
  }
};

const recalculateCounselorRating = async (counselorId: string) => {
  const stats = (await CounselorReview.findOne({
    where: { counselorId },
    attributes: [
      [fn('AVG', col('rating')), 'avgRating'],
      [fn('COUNT', col('id')), 'reviewCount'],
    ],
    raw: true,
  })) as unknown as { avgRating: string | null; reviewCount: string | number | null } | null;

  const avgRating = stats?.avgRating ? parseFloat(stats.avgRating) : 0;
  const reviewCount = Number(stats?.reviewCount || 0);

  await CounselorProfile.update(
    { rating: parseFloat(avgRating.toFixed(2)), totalReviews: reviewCount },
    { where: { [Op.or]: [{ id: counselorId }, { userId: counselorId }] } }
  );
};

// Public: Search counselors
router.get('/search', async (req, res) => {
  try {
    const { 
      specialization, 
      location, 
      minRate, 
      maxRate, 
      sessionType,
      language,
      rating,
      page = 1, 
      limit = 20 
    } = req.query;

    const where: any = {
      isVerified: true,
      acceptingNewClients: true
    };

    if (specialization) {
      where.specializations = { [Op.like]: `%${specialization}%` };
    }
    if (location) {
      where.location = { [Op.like]: `%${location}%` };
    }
    if (minRate || maxRate) {
      where.hourlyRate = {};
      if (minRate) where.hourlyRate[Op.gte] = Number(minRate);
      if (maxRate) where.hourlyRate[Op.lte] = Number(maxRate);
    }
    if (rating) {
      where.rating = { [Op.gte]: Number(rating) };
    }

    const { rows: counselors, count } = await CounselorProfile.findAndCountAll({
      where,
      attributes: [
        'id', 'userId', 'firstName', 'lastName', 'avatar', 'title', 'bio',
        'specializations', 'qualifications', 'certifications', 'experience',
        'languages', 'hourlyRate', 'sessionTypes', 'availability',
        'location', 'timezone', 'isOnline', 'rating', 'totalReviews',
        'totalClients', 'totalSessions', 'responseTime', 'email', 'phone'
      ],
      order: [['rating', 'DESC'], ['totalReviews', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: counselors,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Search counselors error:', error);
    res.status(500).json({ success: false, error: 'Failed to search counselors' });
  }
});

// Public: Get counselor profile by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const counselor = await CounselorProfile.findOne({
      where: { 
        [Op.or]: [{ id }, { userId: id }],
        isVerified: true 
      },
      attributes: [
        'id', 'userId', 'firstName', 'lastName', 'avatar', 'title', 'bio',
        'specializations', 'qualifications', 'certifications', 'experience',
        'languages', 'hourlyRate', 'sessionTypes', 'availability', 'location',
        'timezone', 'isOnline', 'rating', 'totalReviews', 'totalClients',
        'totalSessions', 'responseTime', 'acceptingNewClients', 'socialLinks', 'website'
      ]
    });

    if (!counselor) {
      return res.status(404).json({ success: false, error: 'Counselor not found' });
    }

    res.json({ success: true, data: counselor });
  } catch (error) {
    console.error('Get counselor error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch counselor' });
  }
});

// Public: Get counselor availability
router.get('/:id/availability', async (req, res) => {
  try {
    const { id } = req.params;
    const { date, days = 7 } = req.query;

    const counselor = await CounselorProfile.findOne({
      where: { [Op.or]: [{ id }, { userId: id }] },
      attributes: ['availability', 'timezone', 'sessionTypes']
    });

    if (!counselor) {
      return res.status(404).json({ success: false, error: 'Counselor not found' });
    }

    // Return availability data
    res.json({
      success: true,
      data: {
        availability: counselor.availability,
        timezone: counselor.timezone,
        sessionTypes: counselor.sessionTypes
      }
    });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch availability' });
  }
});

// Public: Get featured counselors
router.get('/featured/list', async (req, res) => {
  try {
    const counselors = await CounselorProfile.findAll({
      where: {
        isVerified: true,
        rating: { [Op.gte]: 4.5 },
        totalReviews: { [Op.gte]: 10 }
      },
      attributes: [
        'id', 'userId', 'firstName', 'lastName', 'avatar', 'title',
        'specializations', 'experience', 'hourlyRate', 'rating', 'totalReviews'
      ],
      order: [['rating', 'DESC']],
      limit: 10
    });

    res.json({ success: true, data: counselors });
  } catch (error) {
    console.error('Get featured counselors error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch featured counselors' });
  }
});

// Public: Get specializations list
router.get('/meta/specializations', async (req, res) => {
  try {
    const specializations = [
      'Career Counseling',
      'College Admissions',
      'Academic Guidance',
      'Mental Health',
      'Stress Management',
      'Anxiety & Depression',
      'Relationship Counseling',
      'Family Therapy',
      'Life Coaching',
      'Executive Coaching',
      'Student Counseling',
      'Grief Counseling',
      'Addiction Counseling',
      'Trauma Therapy',
      'LGBTQ+ Support'
    ];

    res.json({ success: true, data: specializations });
  } catch (error) {
    console.error('Get specializations error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch specializations' });
  }
});

// ================= BOOKING ROUTES =================

// Authenticated: Book a session with a counselor
router.post('/:counselorId/book', async (req, res) => {
  try {
    const { counselorId } = req.params;
    const authUser = await getAuthUser(req.headers.authorization);
    if (!authUser) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    const { userId } = authUser;

    const { date, startTime, endTime, sessionType, notes, appointmentType } = req.body;
    if (!date || !startTime) {
      return res.status(400).json({ success: false, error: 'Date and start time are required' });
    }

    // Check counselor exists
    const counselor = await CounselorProfile.findOne({
      where: { [Op.or]: [{ id: counselorId }, { userId: counselorId }] }
    });
    if (!counselor) {
      return res.status(404).json({ success: false, error: 'Counselor not found' });
    }

    const Appointment = require('../models/Appointment.model').default;

    const appointment = await Appointment.create({
      counselorId: counselor.id,
      clientId: userId,
      clientUserId: userId,
      title: `Session with ${counselor.firstName} ${counselor.lastName}`,
      description: notes || '',
      type: appointmentType || 'initial_consultation',
      sessionType: sessionType || 'video',
      status: 'scheduled',
      priority: 'medium',
      scheduledDate: date,
      startTime: startTime,
      endTime: endTime || calculateEndTime(startTime, 60),
      duration: 60,
      timezone: counselor.timezone || 'Asia/Kolkata',
      location: sessionType === 'in_person' ? (counselor.location || '') : '',
      fee: counselor.hourlyRate || 0,
      discountApplied: 0,
      finalFee: counselor.hourlyRate || 0,
      clientNotes: notes || '',
      tags: [],
    });

    res.status(201).json({
      success: true,
      message: 'Session booked successfully! The counselor will confirm your appointment.',
      data: appointment,
    });
  } catch (error) {
    console.error('Book session error:', error);
    res.status(500).json({ success: false, error: 'Failed to book session' });
  }
});

function calculateEndTime(startTime: string, durationMinutes: number): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMins = totalMinutes % 60;
  return `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;
}

// ================= REVIEW ROUTES =================

// Public: Get reviews for a counselor
router.get('/:counselorId/reviews', async (req, res) => {
  try {
    const { counselorId } = req.params;
    const reviews = await CounselorReview.findAll({
      where: { counselorId },
      order: [['createdAt', 'DESC']],
      limit: 50,
    });
    res.json({ success: true, data: reviews });
  } catch (error) {
    console.error('Get counselor reviews error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch reviews' });
  }
});

// Authenticated: Submit a review for a counselor
router.post('/:counselorId/reviews', async (req, res) => {
  try {
    const { counselorId } = req.params;
    const authUser = await getAuthUser(req.headers.authorization);
    if (!authUser) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    const { userId } = authUser;

    const { rating, review, title } = req.body;
    if (!rating || !review) {
      return res.status(400).json({ success: false, error: 'Rating and review text are required' });
    }

    // Check if user already reviewed this counselor
    const existing = await CounselorReview.findOne({
      where: { counselorId, clientId: userId },
    });

    if (existing) {
      // Update existing review
      existing.rating = rating;
      existing.review = review;
      existing.title = title || '';
      existing.isEdited = true;
      existing.editedAt = new Date();
      await existing.save();

      await recalculateCounselorRating(counselorId);

      return res.json({ success: true, data: existing, message: 'Review updated' });
    }

    // Create new review
    const newReview = await CounselorReview.create({
      counselorId,
      clientId: userId,
      rating,
      review,
      title: title || '',
      aspects: {},
      wouldRecommend: true,
      tags: [],
      status: 'approved',
    });

    await recalculateCounselorRating(counselorId);

    res.status(201).json({ success: true, data: newReview, message: 'Review submitted' });
  } catch (error) {
    console.error('Submit counselor review error:', error);
    res.status(500).json({ success: false, error: 'Failed to submit review' });
  }
});

// Authenticated: Delete own review
router.delete('/:counselorId/reviews', async (req, res) => {
  try {
    const { counselorId } = req.params;
    const authUser = await getAuthUser(req.headers.authorization);
    if (!authUser) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    const { userId } = authUser;

    const review = await CounselorReview.findOne({
      where: { counselorId, clientId: userId },
    });

    if (!review) {
      return res.status(404).json({ success: false, error: 'Review not found' });
    }

    await review.destroy();

    await recalculateCounselorRating(counselorId);

    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    console.error('Delete counselor review error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete review' });
  }
});

export default router;
