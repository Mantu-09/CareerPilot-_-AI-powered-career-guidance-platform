import { Router } from 'express';
import CounselorProfile from '../models/CounselorProfile.model';
import { Op } from 'sequelize';

const router = Router();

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
        'specializations', 'experience', 'languages', 'hourlyRate', 'sessionTypes',
        'location', 'isOnline', 'rating', 'totalReviews', 'totalClients'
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

export default router;
