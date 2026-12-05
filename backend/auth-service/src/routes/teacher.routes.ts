import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import { TeacherApplication } from '../models';
import { logger } from '../utils/logger';

const router = Router();

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function shapePublicTeacher(app: any) {
  const raw = typeof app.toJSON === 'function' ? app.toJSON() : app;
  const subjects = Array.isArray(raw.subjects) ? raw.subjects : [];
  const rate = Number(raw.hourlyRate ?? raw.monthlyRate ?? 0) || 0;
  return {
    id: raw.id,
    name: raw.name || 'Educator',
    bio: raw.bio || '',
    qualifications: raw.education || '',
    education: raw.education || '',
    experience_years: Number(raw.experience) || 0,
    subjects: JSON.stringify(subjects),
    classes_taught: JSON.stringify(Array.isArray(raw.classes) ? raw.classes : []),
    city: raw.city || '',
    state: raw.state || '',
    teaching_mode: raw.teachingMode || 'both',
    fee_range_min: rate,
    fee_range_max: rate ? rate * 2 : 0,
    rating: Number(raw.rating) || 0,
    total_reviews: Number(raw.totalReviews) || 0,
    total_students: 0,
    profile_image: raw.photoUrl || '',
    verified: true,
    availability: raw.availability || 'Flexible timings',
    languages: JSON.stringify(['English', 'Hindi']),
  };
}

async function listPublicTeachers(req: Request, res: Response) {
  try {
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    const subject = typeof req.query.subject === 'string' ? req.query.subject.trim() : '';
    const mode = typeof req.query.teaching_mode === 'string' ? req.query.teaching_mode.trim() : '';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;

    const where: any = { status: 'approved' };
    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (mode && ['online', 'offline', 'both'].includes(mode)) where.teachingMode = mode;

    const { rows, count } = await TeacherApplication.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    let teachers = rows.map(shapePublicTeacher);
    if (subject) {
      const needle = subject.toLowerCase();
      teachers = teachers.filter((t: any) => String(t.subjects).toLowerCase().includes(needle));
    }

    res.json({
      success: true,
      data: {
        teachers,
        total: teachers.length === rows.length ? count : teachers.length,
        page,
        limit,
      },
    });
  } catch (error: any) {
    logger.warn(`[teachers] public listing fallback (empty): ${error?.message || error}`);
    res.json({
      success: true,
      data: { teachers: [], total: 0, page: 1, limit: 20 },
    });
  }
}

router.get('/', listPublicTeachers);
router.get('/search', listPublicTeachers);

router.get('/:id/promotions', (_req: Request, res: Response) => {
  res.json({ success: true, data: { promotions: [], successStories: [] } });
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!UUID_RE.test(id)) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }
    const app = await TeacherApplication.findOne({ where: { id, status: 'approved' } });
    if (!app) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }
    return res.json({ success: true, data: shapePublicTeacher(app) });
  } catch (error: any) {
    logger.warn(`[teachers] detail error: ${error?.message || error}`);
    return res.status(404).json({ success: false, message: 'Teacher not found' });
  }
});

export default router;
