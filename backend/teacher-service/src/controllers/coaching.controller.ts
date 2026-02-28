import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import { QueryTypes } from 'sequelize';

/**
 * Search coaching institutes with filters
 */
export const searchCoachingInstitutes = async (req: Request, res: Response) => {
  try {
    const {
      city,
      state,
      type,
      category,
      search,
      page = 1,
      limit = 20,
    } = req.query;

    let whereClause = `WHERE is_active = true`;
    const replacements: any = {};

    if (city) {
      whereClause += ` AND LOWER(city) LIKE LOWER(:city)`;
      replacements.city = `%${city}%`;
    }

    if (state) {
      whereClause += ` AND LOWER(state) LIKE LOWER(:state)`;
      replacements.state = `%${state}%`;
    }

    if (type) {
      whereClause += ` AND type = :type`;
      replacements.type = type;
    }

    if (category) {
      whereClause += ` AND category = :category`;
      replacements.category = category;
    }

    if (search) {
      whereClause += ` AND (LOWER(name) LIKE LOWER(:search) OR LOWER(city) LIKE LOWER(:search) OR LOWER(description) LIKE LOWER(:searchDesc))`;
      replacements.search = `%${search}%`;
      replacements.searchDesc = `%${search}%`;
    }

    const offset = (Number(page) - 1) * Number(limit);

    // Count query
    const countResult = await sequelize.query(
      `SELECT COUNT(*) as total FROM coaching_institutes ${whereClause}`,
      { replacements, type: QueryTypes.SELECT }
    ) as any[];

    const total = parseInt(countResult[0]?.total || '0');

    // Data query
    const institutes = await sequelize.query(
      `SELECT 
        id, name, slug, type, category,
        city, state, address, phone, email, website,
        description, short_description,
        logo, cover_image,
        exams_covered, courses_offered,
        course_mode, has_online_classes, has_offline_classes, has_hybrid_mode,
        fee_range, min_fees, max_fees,
        overall_rating, total_reviews,
        established_year, success_rate, total_selections,
        total_faculty, total_centers,
        is_verified, is_featured, is_active,
        highlights, usps,
        has_study_material, has_test_series, has_doubt_clearing,
        has_hostel, has_library, has_wifi, has_ac,
        batch_types, batch_sizes,
        top_rankers, top_100_count,
        created_at, updated_at
      FROM coaching_institutes
      ${whereClause}
      ORDER BY is_featured DESC, overall_rating DESC, total_reviews DESC
      LIMIT :limit OFFSET :offset`,
      {
        replacements: { ...replacements, limit: Number(limit), offset },
        type: QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      data: {
        institutes,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          total_pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    console.error('Search coaching institutes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search coaching institutes',
      error: error.message,
    });
  }
};

/**
 * Get coaching institute by ID
 */
export const getCoachingInstituteById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const results = await sequelize.query(
      `SELECT * FROM coaching_institutes WHERE id = :id AND is_active = true`,
      { replacements: { id }, type: QueryTypes.SELECT }
    );

    if (!results || results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Coaching institute not found',
      });
    }

    res.json({
      success: true,
      data: results[0],
    });
  } catch (error: any) {
    console.error('Get coaching institute error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get coaching institute',
      error: error.message,
    });
  }
};

/**
 * Get list of cities that have coaching institutes
 */
export const getCoachingCities = async (_req: Request, res: Response) => {
  try {
    const cities = await sequelize.query(
      `SELECT DISTINCT city FROM coaching_institutes WHERE is_active = true ORDER BY city`,
      { type: QueryTypes.SELECT }
    );

    res.json({
      success: true,
      data: cities.map((c: any) => c.city),
    });
  } catch (error: any) {
    console.error('Get coaching cities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get cities',
      error: error.message,
    });
  }
};
