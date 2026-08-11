import { Router, Request, Response } from 'express';
import { College, CollegeCourse, CollegePlacement, SavedCollege } from '../models';
import { Op } from 'sequelize';

const router = Router();

/**
 * GET /api/v1/colleges
 * Get all colleges with filters
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      search,
      type,
      region,
      city,
      state,
      country,
      page = 1,
      limit = 20,
      sortBy = 'ranking_india',
      sortOrder = 'ASC'
    } = req.query;

    const where: any = { is_active: true };

    // Search filter
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { short_name: { [Op.like]: `%${search}%` } },
        { city: { [Op.like]: `%${search}%` } },
      ];
    }

    // Type filter
    if (type) {
      where.type = type;
    }

    // Region filter
    if (region) {
      where.region = region;
    }

    // City filter
    if (city) {
      where.city = city;
    }

    // State filter
    if (state) {
      where.state = state;
    }

    // Country filter
    if (country) {
      where.country = country;
    }

    // Allowlist sortBy to prevent SQL column injection via user-controlled order clause
    const ALLOWED_SORT_COLUMNS = [
      'ranking_india', 'ranking_world', 'name', 'established_year',
      'total_students', 'created_at', 'updated_at'
    ];
    const ALLOWED_SORT_ORDERS = ['ASC', 'DESC'];
    const safeSortBy = ALLOWED_SORT_COLUMNS.includes(String(sortBy)) ? String(sortBy) : 'ranking_india';
    const safeSortOrder = ALLOWED_SORT_ORDERS.includes(String(sortOrder).toUpperCase()) ? String(sortOrder).toUpperCase() : 'ASC';

    const { count, rows: colleges } = await College.findAndCountAll({
      where,
      include: [
        { model: CollegeCourse, as: 'courses', required: false, limit: 5 },
        { model: CollegePlacement, as: 'placements', required: false, limit: 1, order: [['year', 'DESC']] },
      ],
      order: [[safeSortBy, safeSortOrder]],
      limit: Number(limit),
      offset,
    });

    res.json({
      success: true,
      data: {
        colleges,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching colleges:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch colleges',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/colleges/:id
 * Get college by ID with full details
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const college = await College.findByPk(id, {
      include: [
        {
          model: CollegeCourse,
          as: 'courses',
        },
        {
          model: CollegePlacement,
          as: 'placements',
          order: [['year', 'DESC']],
        },
      ],
    });

    if (!college) {
      return res.status(404).json({
        success: false,
        message: 'College not found',
      });
    }

    res.json({
      success: true,
      data: college,
    });
  } catch (error) {
    console.error('Error fetching college:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch college',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/colleges/slug/:slug
 * Get college by slug
 */
router.get('/slug/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const college = await College.findOne({
      where: { slug },
      include: [
        {
          model: CollegeCourse,
          as: 'courses',
        },
        {
          model: CollegePlacement,
          as: 'placements',
          order: [['year', 'DESC']],
        },
      ],
    });

    if (!college) {
      return res.status(404).json({
        success: false,
        message: 'College not found',
      });
    }

    res.json({
      success: true,
      data: college,
    });
  } catch (error) {
    console.error('Error fetching college:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch college',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/v1/colleges
 * Create a new college (Admin only)
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const collegeData = req.body;
    
    // Generate slug if not provided
    if (!collegeData.slug) {
      collegeData.slug = College.generateSlug(collegeData.name);
    }

    const college = await College.create(collegeData);

    res.status(201).json({
      success: true,
      message: 'College created successfully',
      data: college,
    });
  } catch (error) {
    console.error('Error creating college:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create college',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * PUT /api/v1/colleges/:id
 * Update a college (Admin only)
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const college = await College.findByPk(id);

    if (!college) {
      return res.status(404).json({
        success: false,
        message: 'College not found',
      });
    }

    await college.update(updateData);

    res.json({
      success: true,
      message: 'College updated successfully',
      data: college,
    });
  } catch (error) {
    console.error('Error updating college:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update college',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/v1/colleges/:id/save
 * Save/bookmark a college for a user
 */
router.post('/:id/save', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { user_id, notes } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id is required',
      });
    }

    // Check if already saved
    const existing = await SavedCollege.findOne({
      where: { user_id, college_id: id },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'College already saved',
      });
    }

    const savedCollege = await SavedCollege.create({
      user_id,
      college_id: id,
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'College saved successfully',
      data: savedCollege,
    });
  } catch (error) {
    console.error('Error saving college:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save college',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * DELETE /api/v1/colleges/:id/save
 * Unsave/unbookmark a college for a user
 */
router.delete('/:id/save', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id is required',
      });
    }

    const deleted = await SavedCollege.destroy({
      where: { user_id, college_id: id },
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Saved college not found',
      });
    }

    res.json({
      success: true,
      message: 'College unsaved successfully',
    });
  } catch (error) {
    console.error('Error unsaving college:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unsave college',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/colleges/saved/:userId
 * Get all saved colleges for a user
 */
router.get('/saved/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const savedColleges = await SavedCollege.findAll({
      where: { user_id: userId },
      include: [
        {
          model: College,
          as: 'college',
          include: [
            {
              model: CollegePlacement,
              as: 'placements',
              limit: 1,
              order: [['year', 'DESC']],
            },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({
      success: true,
      data: savedColleges,
    });
  } catch (error) {
    console.error('Error fetching saved colleges:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch saved colleges',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/colleges/filters/options
 * Get filter options (types, cities, states)
 */
router.get('/filters/options', async (req: Request, res: Response) => {
  try {
    const [types, cities, states, countries] = await Promise.all([
      College.findAll({
        attributes: ['type'],
        group: ['type'],
        raw: true,
      }),
      College.findAll({
        attributes: ['city'],
        group: ['city'],
        raw: true,
      }),
      College.findAll({
        attributes: ['state'],
        where: { state: { [Op.not]: null } } as any,
        group: ['state'],
        raw: true,
      }),
      College.findAll({
        attributes: ['country'],
        group: ['country'],
        raw: true,
      }),
    ]);

    res.json({
      success: true,
      data: {
        types: types.map((t: any) => t.type),
        cities: cities.map((c: any) => c.city),
        states: states.map((s: any) => s.state),
        countries: countries.map((c: any) => c.country),
      },
    });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch filter options',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
