import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import { CounselorApplication } from '../models';
import { logger } from '../utils/logger';

const router = Router();

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function shapePublicCounselor(app: any) {
  const raw = typeof app.toJSON === 'function' ? app.toJSON() : app;
  const fullName = String(raw.name || 'Career Counselor').trim();
  const [firstName, ...rest] = fullName.split(/\s+/);
  return {
    id: raw.id,
    firstName: firstName || 'Career',
    lastName: rest.join(' '),
    location: raw.city || raw.state || 'India',
    specializations: Array.isArray(raw.specializations) ? raw.specializations : [],
    qualifications: raw.education || '',
    experience: Number(raw.experience) || 0,
    rating: Number(raw.rating) || 0,
    totalReviews: Number(raw.totalReviews) || 0,
    bio: raw.bio || '',
    avatar: raw.photoUrl || '',
    availability: raw.availability || {},
    hourlyRate: Number(raw.hourlyRate) || 0,
    sessionTypes: raw.sessionMode ? [raw.sessionMode] : ['online'],
    certifications: Array.isArray(raw.certifications) ? raw.certifications : [],
    languages: Array.isArray(raw.languages) ? raw.languages : ['English', 'Hindi'],
    title: raw.title || 'Career Counselor',
    timezone: 'Asia/Kolkata',
    totalClients: 0,
    totalSessions: 0,
    responseTime: 0,
    isOnline: false,
  };
}

async function listPublicCounselors(req: Request, res: Response) {
  try {
    const city = typeof req.query.location === 'string' ? req.query.location.trim() : '';
    const specialization = typeof req.query.specialization === 'string' ? req.query.specialization.trim() : '';
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const where: any = { status: 'approved' };
    if (city) where.city = { [Op.iLike]: `%${city}%` };

    const rows = await CounselorApplication.findAll({
      where,
      limit,
      order: [['createdAt', 'DESC']],
    });

    let data = rows.map(shapePublicCounselor);
    if (specialization) {
      const needle = specialization.toLowerCase();
      data = data.filter((c: any) => JSON.stringify(c.specializations).toLowerCase().includes(needle));
    }

    res.json({ success: true, data });
  } catch (error: any) {
    logger.warn(`[counselors] public listing fallback (empty): ${error?.message || error}`);
    res.json({ success: true, data: [] });
  }
}

router.get('/', listPublicCounselors);
router.get('/search', listPublicCounselors);

router.get('/:id/reviews', (_req: Request, res: Response) => {
  res.json({ success: true, data: [] });
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!UUID_RE.test(id)) {
      return res.status(404).json({ success: false, message: 'Counselor not found' });
    }
    const app = await CounselorApplication.findOne({ where: { id, status: 'approved' } });
    if (!app) {
      return res.status(404).json({ success: false, message: 'Counselor not found' });
    }
    return res.json({ success: true, data: shapePublicCounselor(app) });
  } catch (error: any) {
    logger.warn(`[counselors] detail error: ${error?.message || error}`);
    return res.status(404).json({ success: false, message: 'Counselor not found' });
  }
});

export default router;
