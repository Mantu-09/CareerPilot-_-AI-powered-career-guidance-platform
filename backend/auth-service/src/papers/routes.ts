/**
 * Papers, Exam, and Paper Requests routes — embedded directly in auth-service.
 * Mount at: app.use('/api/papers', papersRouter)
 *
 * Frontend base URL: careerpilot-apii.onrender.com/api
 * Frontend calls:    /papers/categories, /papers/search, /papers/exam/..., etc.
 */
import { Router, Request, Response, NextFunction } from 'express';
import { Op, literal, fn, col } from 'sequelize';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import {
  PaperCategory, Board, Subject, ExamType, Paper,
  PaperQuestion, ExamAttempt, PaperBookmark, PaperRequest,
} from './models';
import { logger } from '../utils/logger';
import { shapePublicPaper, shapePublicPaperRequest } from '../utils/publicPiiSanitizer';
import { normalizeReportPayload, validateUgcText } from '../utils/ugcModeration';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


const router = Router();

// ─── Auth Helpers ─────────────────────────────────────────────────────────────
// SECURITY: JWT_SECRET MUST be set via environment variable — no fallback allowed.
if (!process.env.JWT_SECRET) {
  console.error('[FATAL] JWT_SECRET environment variable is not set. Service cannot start securely.');
  process.exit(1);
}
const JWT_SECRET = process.env.JWT_SECRET;

interface AuthUser { userId: string; role: string; email: string; }

const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '') || (req.query.token as string);
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    (req as any).user = { userId: decoded.userId || decoded.id || decoded.sub, role: decoded.role, email: decoded.email };
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

const optionalAuth = (req: Request, _res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      (req as any).user = { userId: decoded.userId || decoded.id || decoded.sub, role: decoded.role, email: decoded.email };
    } catch { /* optional */ }
  }
  next();
};

const adminRoles = ['super_admin', 'platform_admin', 'developer', 'content_manager'];
const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const user = (req as any).user;
  if (!user || !adminRoles.includes(user.role))
    return res.status(403).json({ success: false, message: 'Admin access required' });
  next();
};

// ─── Rate Limiters ────────────────────────────────────────────────────────────
const downloadLimiter = rateLimit({ windowMs: 60*60*1000, max: 30, standardHeaders: true, legacyHeaders: false });
const examStartLimiter = rateLimit({ windowMs: 60*60*1000, max: 10, standardHeaders: true, legacyHeaders: false });
const requestLimiter  = rateLimit({ windowMs: 60*60*1000, max: 5, standardHeaders: true, legacyHeaders: false });
const reportLimiter   = rateLimit({ windowMs: 60*60*1000, max: 15, standardHeaders: true, legacyHeaders: false });

// ─── HELPER: build paper include array ────────────────────────────────────────
const paperIncludes = () => [
  { model: PaperCategory, as: 'category', attributes: ['id','name','slug','icon'] },
  { model: ExamType,      as: 'examType', attributes: ['id','name','slug','difficulty'] },
  { model: Board,         as: 'board',    attributes: ['id','name','slug','shortName','type','state'] },
  { model: Subject,       as: 'subject',  attributes: ['id','name','slug','icon','color'] },
];

// ─── CATEGORIES ───────────────────────────────────────────────────────────────
router.get('/categories', async (_req, res) => {
  try {
    const cats = await PaperCategory.findAll({ where: { isActive: true }, order: [['order','ASC'],['name','ASC']] });
    res.json({ success: true, data: cats });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── EXAM TYPES ───────────────────────────────────────────────────────────────
router.get('/exam-types/:categorySlug?', async (req, res) => {
  try {
    const where: any = { isActive: true };
    if (req.params.categorySlug || req.query.category) {
      const slug = (req.params.categorySlug || req.query.category) as string;
      const cat = await PaperCategory.findOne({ where: { slug } });
      if (cat) where.categoryId = cat.id;
    }
    const types = await ExamType.findAll({ where, order: [['name','ASC']] });
    res.json({ success: true, data: types });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── BOARDS ───────────────────────────────────────────────────────────────────
router.get('/boards', async (req, res) => {
  try {
    const where: any = { isActive: true };
    if (req.query.type) where.type = req.query.type;
    const boards = await Board.findAll({ where, order: [['name','ASC']] });
    res.json({ success: true, data: boards });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── SUBJECTS ─────────────────────────────────────────────────────────────────
router.get('/subjects', async (_req, res) => {
  try {
    const subjects = await Subject.findAll({ where: { isActive: true }, order: [['name','ASC']] });
    res.json({ success: true, data: subjects });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── STATS ────────────────────────────────────────────────────────────────────
router.get('/stats', async (_req, res) => {
  try {
    const [totalPapers, totalDownloadsRow, categoryCounts, yearCounts] = await Promise.all([
      Paper.count({ where: { isActive: true } }),
      Paper.findOne({
        attributes: [[fn('COALESCE', fn('SUM', col('download_count')), 0), 'totalDownloads']],
        where: { isActive: true },
        raw: true,
      }),
      Paper.findAll({
        attributes: [[col('category_id'), 'categoryId'], [fn('COUNT', '*'), 'count']],
        where: { isActive: true },
        group: ['category_id'],
        raw: true,
      }),
      Paper.findAll({
        attributes: [[col('year'), 'year'], [fn('COUNT', '*'), 'count']],
        where: { isActive: true },
        group: ['year'],
        order: [[col('year'), 'DESC']],
        raw: true,
      }),
    ]);
    const totalDownloads = Number((totalDownloadsRow as any)?.totalDownloads || 0);
    res.json({ success: true, data: { totalPapers, totalDownloads, totalViews: 0, categoryCounts, yearCounts } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── YEARS ────────────────────────────────────────────────────────────────────
router.get('/years', async (_req, res) => {
  try {
    const rows = await Paper.findAll({ attributes: ['year'], where: { isActive: true }, group: ['year'], order: [['year','DESC']], raw: true });
    res.json({ success: true, data: rows.map((r: any) => r.year) });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── COUNTS BY CATEGORY ───────────────────────────────────────────────────────
router.get('/counts-by-category', async (_req, res) => {
  try {
    const categories = await PaperCategory.findAll({ where: { isActive: true }, attributes: ['id','slug','name'] });
    const counts: Record<string, number> = {};
    await Promise.all(categories.map(async (cat: any) => {
      const count = await Paper.count({ where: { isActive: true, categoryId: cat.id } });
      counts[cat.slug] = count;
    }));
    res.json({ success: true, data: counts });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── SEARCH ───────────────────────────────────────────────────────────────────
router.get('/search', optionalAuth, async (req, res) => {
  try {
    const { category, examType, board, subject, year, classLevel, stream, language, hasSolution,
            hasDigitalExam, search, page = 1, limit = 20, sortBy = 'year', sortOrder = 'DESC' } = req.query as any;
    const where: any = { isActive: true };
    if (search)         where[Op.or] = [{ title: { [Op.iLike]: `%${search}%` } }, { tags: { [Op.iLike]: `%${search}%` } }];
    if (year)           where.year = Number(year);
    if (classLevel)     where.classLevel = classLevel;
    if (stream)         where.stream = stream;
    if (language)       where.language = language;
    if (hasSolution === 'true')     where.hasSolution = true;
    if (hasDigitalExam === 'true')  where.hasDigitalExam = true;

    // Build includes — use required:true when filtering by association so the WHERE applies
    const catInclude: any = { model: PaperCategory, as: 'category', attributes: ['id','name','slug','icon'] };
    const etInclude:  any = { model: ExamType,      as: 'examType', attributes: ['id','name','slug','difficulty'] };
    const bdInclude:  any = { model: Board,          as: 'board',    attributes: ['id','name','slug','shortName','type','state'] };
    const sjInclude:  any = { model: Subject,        as: 'subject',  attributes: ['id','name','slug','icon','color'] };
    if (category) { catInclude.where = { slug: category }; catInclude.required = true; }
    if (examType) { etInclude.where  = { slug: examType };  etInclude.required = true; }
    if (board)    { bdInclude.where  = { slug: board };     bdInclude.required = true; }
    if (subject)  { sjInclude.where  = { slug: subject };   sjInclude.required = true; }

    const allowedSort = ['year','downloadCount','viewCount','rating','id','title'];
    const orderField = allowedSort.includes(sortBy) ? sortBy : 'year';
    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await Paper.findAndCountAll({
      where, include: [catInclude, etInclude, bdInclude, sjInclude],
      order: [[orderField, sortOrder === 'ASC' ? 'ASC' : 'DESC']],
      limit: Math.min(Number(limit), 50), offset, distinct: true,
    });
    const viewer = (req as any).user;
    res.json({
      success: true,
      data: {
        papers: rows.map(p => shapePublicPaper(p, viewer)),
        pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
      },
    });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── FEATURED ─────────────────────────────────────────────────────────────────
router.get('/featured', optionalAuth, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit || 10), 20);
    const papers = await Paper.findAll({ where: { isActive: true, isFeatured: true }, include: paperIncludes(), limit, order: [['id','DESC']] });
    const viewer = (req as any).user;
    res.json({ success: true, data: papers.map(p => shapePublicPaper(p, viewer)) });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── POPULAR ──────────────────────────────────────────────────────────────────
router.get('/popular', optionalAuth, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit || 10), 20);
    const papers = await Paper.findAll({ where: { isActive: true }, include: paperIncludes(), limit, order: [['downloadCount','DESC']] });
    const viewer = (req as any).user;
    res.json({ success: true, data: papers.map(p => shapePublicPaper(p, viewer)) });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});
router.get('/trending', optionalAuth, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit || 10), 20);
    const papers = await Paper.findAll({ where: { isActive: true }, include: paperIncludes(), limit, order: [['downloadCount','DESC']] });
    const viewer = (req as any).user;
    res.json({ success: true, data: papers.map(p => shapePublicPaper(p, viewer)) });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── RECENT ───────────────────────────────────────────────────────────────────
router.get('/recent', optionalAuth, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit || 10), 20);
    const papers = await Paper.findAll({ where: { isActive: true }, include: paperIncludes(), limit, order: [['id','DESC']] });
    const viewer = (req as any).user;
    res.json({ success: true, data: papers.map(p => shapePublicPaper(p, viewer)) });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── BOOKMARKS ────────────────────────────────────────────────────────────────
router.get('/bookmarks', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const bmarks = await PaperBookmark.findAll({ where: { userId } });
    const paperIds = bmarks.map((b: any) => b.paperId);
    if (!paperIds.length) return res.json({ success: true, data: [] });
    const papers = await Paper.findAll({ where: { id: paperIds, isActive: true }, include: paperIncludes() });
    res.json({ success: true, data: papers });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});
router.get('/saved', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const bmarks = await PaperBookmark.findAll({ where: { userId } });
    const paperIds = bmarks.map((b: any) => b.paperId);
    if (!paperIds.length) return res.json({ success: true, data: [] });
    const papers = await Paper.findAll({ where: { id: paperIds, isActive: true }, include: paperIncludes() });
    res.json({ success: true, data: papers });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── ADMIN STATS ──────────────────────────────────────────────────────────────
router.get('/admin/stats', authenticate, requireAdmin, async (_req, res) => {
  try {
    const [totalPapers, activePapers, totalDownloads, papersWithExam, recentPapers] = await Promise.all([
      Paper.count(), Paper.count({ where: { isActive: true } }),
      Paper.sum('downloadCount'),
      Paper.count({ where: { hasDigitalExam: true } }),
      Paper.findAll({ order: [['id','DESC']], limit: 10, include: paperIncludes() }),
    ]);
    res.json({ success: true, data: { totalPapers, activePapers, totalDownloads: totalDownloads||0, papersWithDigitalExam: papersWithExam, recentPapers } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── ADMIN PAPER CRUD ─────────────────────────────────────────────────────────
router.post('/admin/papers', authenticate, requireAdmin, async (req, res) => {
  try {
    const slug = req.body.slug || req.body.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-+$/,'') + '-' + Date.now();
    const paper = await Paper.create({ ...req.body, slug, createdBy: (req as any).user.userId });
    res.status(201).json({ success: true, data: paper });
  } catch (e: any) { res.status(400).json({ success: false, message: e.message }); }
});

router.put('/admin/papers/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id);
    if (!paper) return res.status(404).json({ success: false, message: 'Paper not found' });
    await paper.update(req.body);
    res.json({ success: true, data: paper });
  } catch (e: any) { res.status(400).json({ success: false, message: e.message }); }
});

router.delete('/admin/papers/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id);
    if (!paper) return res.status(404).json({ success: false, message: 'Paper not found' });
    await paper.update({ isActive: false });
    res.status(204).send();
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.put('/admin/papers/:id/toggle-status', authenticate, requireAdmin, async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id);
    if (!paper) return res.status(404).json({ success: false, message: 'Paper not found' });
    await paper.update({ isActive: !(paper as any).isActive });
    res.json({ success: true, data: { isActive: (paper as any).isActive } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── ADMIN QUESTION MANAGEMENT ────────────────────────────────────────────────
router.post('/admin/papers/:id/questions', authenticate, requireAdmin, async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id);
    if (!paper) return res.status(404).json({ success: false, message: 'Paper not found' });
    const count = await PaperQuestion.count({ where: { paperId: req.params.id } });
    const question = await PaperQuestion.create({ ...req.body, paperId: req.params.id, questionNumber: count + 1 });
    res.status(201).json({ success: true, data: question });
  } catch (e: any) { res.status(400).json({ success: false, message: e.message }); }
});

router.put('/admin/papers/:id/questions/:qId', authenticate, requireAdmin, async (req, res) => {
  try {
    const q = await PaperQuestion.findOne({ where: { id: req.params.qId, paperId: req.params.id } });
    if (!q) return res.status(404).json({ success: false, message: 'Question not found' });
    await q.update(req.body);
    res.json({ success: true, data: q });
  } catch (e: any) { res.status(400).json({ success: false, message: e.message }); }
});

router.delete('/admin/papers/:id/questions/:qId', authenticate, requireAdmin, async (req, res) => {
  try {
    const q = await PaperQuestion.findOne({ where: { id: req.params.qId, paperId: req.params.id } });
    if (!q) return res.status(404).json({ success: false, message: 'Question not found' });
    await q.destroy();
    res.status(204).send();
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.post('/admin/papers/:id/questions/bulk', authenticate, requireAdmin, async (req, res) => {
  // Basic implementation — accept pre-parsed JSON array of questions
  try {
    const { questions } = req.body;
    if (!Array.isArray(questions) || !questions.length)
      return res.status(400).json({ success: false, message: 'questions array required' });
    const existing = await PaperQuestion.count({ where: { paperId: req.params.id } });
    const records = questions.map((q: any, i: number) => ({ ...q, paperId: req.params.id, questionNumber: existing + i + 1 }));
    await PaperQuestion.bulkCreate(records);
    res.json({ success: true, data: { imported: records.length } });
  } catch (e: any) { res.status(400).json({ success: false, message: e.message }); }
});

// ─── EXAM ROUTES ──────────────────────────────────────────────────────────────
// History and stats BEFORE /:paperId/start to avoid param collision
router.get('/exam/history', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const { count, rows } = await ExamAttempt.findAndCountAll({
      where: { userId }, include: [{ model: Paper, as: 'paper', attributes: ['id','title','year','difficulty'], include: paperIncludes() }],
      order: [['id','DESC']], limit, offset: (page-1)*limit,
    });
    res.json({ success: true, data: { attempts: rows, pagination: { total: count, page, limit, totalPages: Math.ceil(count/limit) } } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.get('/exam/stats', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const attempts = await ExamAttempt.findAll({ where: { userId, isCompleted: true } });
    const scores = attempts.filter((a:any) => a.score !== null).map((a:any) => a.score);
    res.json({ success: true, data: {
      totalAttempts: attempts.length,
      completedAttempts: scores.length,
      averageScore: scores.length ? scores.reduce((a:number,b:number)=>a+b,0)/scores.length : 0,
      bestScore: scores.length ? Math.max(...scores) : 0,
      recentAttempts: attempts.slice(0, 5),
    }});
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.post('/exam/:paperId/start', authenticate, examStartLimiter, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { paperId } = req.params;
    const language = req.body.language || 'en';

    // 1. Verify paper exists and is active
    const paper = await Paper.findOne({ where: { id: paperId, isActive: true } });
    if (!paper) return res.status(404).json({ success: false, message: 'Paper not found or inactive' });

    // 2. Fetch questions (excluding answers)
    const questions = await PaperQuestion.findAll({
      where: { paperId },
      order: [['questionNumber', 'ASC']],
      attributes: { exclude: ['correctOption', 'explanationEn', 'explanationHi'] },
    });
    if (!questions.length) {
      return res.status(400).json({
        success: false,
        message: 'No MCQ questions available for this paper yet. Check back soon!',
      });
    }

    // 3. Create attempt record
    const totalMarks = questions.reduce((sum: number, q: any) => sum + (q.marks || 1), 0);
    let attempt: any;
    try {
      attempt = await ExamAttempt.create({
        userId,
        paperId,
        language,
        startedAt: new Date(),
        answers: {},
        totalMarks,
        isCompleted: false,
      });
    } catch (dbErr: any) {
      // Detect DB schema errors: table missing OR column missing
      const msg = dbErr.message || '';
      const isSchemaError = msg.includes('does not exist') &&
        (msg.includes('relation') || msg.includes('column') || msg.includes('table'));
      if (isSchemaError) {
        // Trigger migration on-the-fly so next attempt succeeds
        try {
          const { runPapersMigration } = await import('./migrate');
          await runPapersMigration();
          logger.info('[exam/start] On-the-fly migration completed — please retry');
        } catch (migErr: any) {
          logger.error('[exam/start] On-the-fly migration failed:', migErr.message);
        }
        return res.status(503).json({
          success: false,
          message: 'Exam database is being set up. Please try again in 10 seconds.',
          detail: msg,
        });
      }
      throw dbErr; // re-throw unexpected errors
    }

    return res.status(201).json({
      success: true,
      data: {
        id: attempt.id,          // <-- top-level id so frontend can navigate
        attemptId: attempt.id,
        paper: {
          id: (paper as any).id,
          title: (paper as any).title,
          year: (paper as any).year,
          durationMinutes: (paper as any).durationMinutes || 90,
          totalMarks,
        },
        questions,
        language,
      },
    });
  } catch (e: any) {
    console.error('[exam/start] 500:', e.message, e.stack?.split('\n').slice(0,3));
    return res.status(500).json({ success: false, message: e.message || 'Internal server error' });
  }
});

router.get('/exam/attempt/:attemptId', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const attempt = await ExamAttempt.findOne({ where: { id: req.params.attemptId, userId } });
    if (!attempt) return res.status(404).json({ success: false, message: 'Attempt not found' });

    const questions = await PaperQuestion.findAll({
      where: { paperId: (attempt as any).paperId },
      order: [['questionNumber','ASC']],
      attributes: { exclude: ['correctOption','explanationEn','explanationHi'] },
    });
    res.json({ success: true, data: { attempt, questions } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.put('/exam/attempt/:attemptId/answer', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { questionId, answer } = req.body;
    const attempt = await ExamAttempt.findOne({ where: { id: req.params.attemptId, userId, isCompleted: false } });
    if (!attempt) return res.status(404).json({ success: false, message: 'Active attempt not found' });
    const answers = { ...(attempt as any).answers, [questionId]: answer };
    await attempt.update({ answers });
    res.json({ success: true, data: { saved: true } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.post('/exam/attempt/:attemptId/submit', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const attempt = await ExamAttempt.findOne({ where: { id: req.params.attemptId, userId, isCompleted: false } });
    if (!attempt) return res.status(404).json({ success: false, message: 'Active attempt not found' });

    const questions = await PaperQuestion.findAll({ where: { paperId: (attempt as any).paperId } });
    const answers = (attempt as any).answers as Record<string, string>;
    let score = 0, correctCount = 0, wrongCount = 0, unattemptedCount = 0;
    const sectionScores: Record<string, { score: number; total: number }> = {};

    for (const q of questions) {
      const qAny = q as any;
      const section = qAny.section || 'General';
      if (!sectionScores[section]) sectionScores[section] = { score: 0, total: 0 };
      sectionScores[section].total += qAny.marks || 1;
      const userAnswer = answers[qAny.id];
      if (!userAnswer) { unattemptedCount++; continue; }
      if (userAnswer === qAny.correctOption) {
        score += qAny.marks || 1;
        correctCount++;
        sectionScores[section].score += qAny.marks || 1;
      } else {
        score -= qAny.negativeMarks || 0;
        wrongCount++;
      }
    }

    const submittedAt = new Date();
    const totalTimeSeconds = Math.round((submittedAt.getTime() - (attempt as any).startedAt.getTime()) / 1000);
    await attempt.update({ isCompleted: true, submittedAt, score, correctCount, wrongCount, unattemptedCount, sectionScores, totalTimeSeconds });
    res.json({ success: true, data: { score, totalMarks: (attempt as any).totalMarks, correctCount, wrongCount, unattemptedCount, percentage: Math.round((score / ((attempt as any).totalMarks||1)) * 100), totalTimeSeconds } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.get('/exam/attempt/:attemptId/result/card', authenticate, async (req, res) => {
  // Simple text result card — no pdfkit dependency needed in auth-service
  try {
    const userId = (req as any).user.userId;
    const attempt = await ExamAttempt.findOne({ where: { id: req.params.attemptId, userId, isCompleted: true }, include: [{ model: Paper, as: 'paper' }] });
    if (!attempt) return res.status(404).json({ success: false, message: 'Completed attempt not found' });
    const a = attempt as any;
    const pct = Math.round((a.score / (a.totalMarks||1)) * 100);
    const grade = pct>=90?'A+':pct>=80?'A':pct>=70?'B':pct>=60?'C':pct>=50?'D':'F';
    res.setHeader('Content-Type','text/html');
    res.send(`<!DOCTYPE html><html><head><title>CareerPilot Result Card</title><style>body{font-family:Arial,sans-serif;padding:40px;background:#f8fafc}.card{background:#fff;border-radius:12px;padding:40px;max-width:600px;margin:0 auto;box-shadow:0 4px 24px rgba(0,0,0,.1)}h1{color:#6366f1}h2{color:#374151}.score{font-size:48px;font-weight:bold;color:#6366f1;text-align:center}.grade{font-size:32px;font-weight:bold;color:#10b981;text-align:center}.stats{display:flex;gap:16px;justify-content:center;flex-wrap:wrap}.stat{background:#f3f4f6;padding:16px;border-radius:8px;text-align:center}.footer{margin-top:32px;text-align:center;color:#9ca3af;font-size:12px}</style></head><body><div class="card"><h1>🎓 CareerPilot</h1><h2>${a.paper?.title||'Practice Exam'}</h2><div class="score">${a.score}/${a.totalMarks}</div><div class="grade">Grade: ${grade} (${pct}%)</div><div class="stats"><div class="stat"><div style="font-size:24px;font-weight:bold;color:#10b981">${a.correctCount}</div><div>Correct</div></div><div class="stat"><div style="font-size:24px;font-weight:bold;color:#ef4444">${a.wrongCount}</div><div>Wrong</div></div><div class="stat"><div style="font-size:24px;font-weight:bold;color:#f59e0b">${a.unattemptedCount}</div><div>Skipped</div></div><div class="stat"><div style="font-size:24px;font-weight:bold;color:#6366f1">${Math.round(a.totalTimeSeconds/60)}m</div><div>Time</div></div></div><div class="footer">Generated by CareerPilot • Attempt ID: ${a.id}</div></div></body></html>`);
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.get('/exam/attempt/:attemptId/result', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const attempt = await ExamAttempt.findOne({ where: { id: req.params.attemptId, userId, isCompleted: true }, include: [{ model: Paper, as: 'paper', include: paperIncludes() }] });
    if (!attempt) return res.status(404).json({ success: false, message: 'Completed attempt not found' });
    const questions = await PaperQuestion.findAll({ where: { paperId: (attempt as any).paperId }, order: [['questionNumber','ASC']] });
    res.json({ success: true, data: { attempt, questions } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── PAPER REQUESTS (upvote board) ────────────────────────────────────────────
router.get('/requests/list', optionalAuth, async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    const { count, rows } = await PaperRequest.findAndCountAll({
      order: [['upvoteCount','DESC'],['id','DESC']],
      limit, offset: (page-1)*limit,
    });
    const viewer = (req as any).user;
    res.json({
      success: true,
      data: {
        requests: rows.map(r => shapePublicPaperRequest(r, viewer)),
        pagination: { total: count, page, limit, totalPages: Math.ceil(count/limit) },
      },
    });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.post('/requests', requestLimiter, optionalAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const { title, description, category, examType, year, subject, requesterName, requesterEmail } = req.body || {};
    const titleCheck = validateUgcText(title, 'Title', { minLength: 5, maxUrls: 0 });
    if (!titleCheck.ok) {
      return res.status(400).json({ success: false, message: titleCheck.reason });
    }
    if (description) {
      const descCheck = validateUgcText(description, 'Description', { minLength: 5, maxUrls: 1 });
      if (!descCheck.ok) {
        return res.status(400).json({ success: false, message: descCheck.reason });
      }
    }
    const request = await PaperRequest.create({
      title: String(title).trim().slice(0, 500),
      description: typeof description === 'string' ? description.trim().slice(0, 2000) : null,
      category,
      examType,
      year,
      subject,
      requesterEmail,
      requestedBy: user?.userId,
      requesterName: requesterName || user?.email?.split('@')[0] || 'Anonymous',
      upvoteCount: 0, upvotedBy: [], status: 'pending',
    });
    res.status(201).json({ success: true, data: request });
  } catch (e: any) { res.status(400).json({ success: false, message: e.message }); }
});

router.post('/requests/:id/report', reportLimiter, optionalAuth, async (req, res) => {
  try {
    const parsed = normalizeReportPayload(req.body || {});
    if (!parsed.ok) return res.status(400).json({ success: false, message: parsed.error });
    const request = await PaperRequest.findByPk(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    logger.warn('[UGC_REPORT][paper_request]', { requestId: req.params.id, reason: parsed.reason, details: parsed.details, reporterIp: req.ip });
    res.status(202).json({ success: true, message: 'Report received for editorial review.' });
  } catch (e: any) {
    res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message });
  }
});

router.post('/:id/report', reportLimiter, optionalAuth, async (req, res) => {
  try {
    const parsed = normalizeReportPayload(req.body || {});
    if (!parsed.ok) return res.status(400).json({ success: false, message: parsed.error });
    const paper = await Paper.findByPk(req.params.id);
    if (!paper) return res.status(404).json({ success: false, message: 'Paper not found' });
    logger.warn('[UGC_REPORT][paper]', { paperId: req.params.id, reason: parsed.reason, details: parsed.details, reporterIp: req.ip });
    res.status(202).json({ success: true, message: 'Copyright or accuracy report received for review.' });
  } catch (e: any) {
    res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message });
  }
});

router.post('/requests/:id/upvote', optionalAuth, async (req, res) => {
  try {
    const request = await PaperRequest.findByPk(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    const userId = (req as any).user?.userId || req.ip;
    const upvotedBy: string[] = (request as any).upvotedBy || [];
    const alreadyUpvoted = upvotedBy.includes(userId);
    if (alreadyUpvoted) {
      await request.update({ upvotedBy: upvotedBy.filter(u => u !== userId), upvoteCount: Math.max(0, (request as any).upvoteCount - 1) });
    } else {
      await request.update({ upvotedBy: [...upvotedBy, userId], upvoteCount: (request as any).upvoteCount + 1 });
    }
    res.json({ success: true, data: { upvoted: !alreadyUpvoted, upvoteCount: (request as any).upvoteCount } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.get('/requests/stats', authenticate, requireAdmin, async (_req, res) => {
  try {
    const [total, pending, fulfilled] = await Promise.all([
      PaperRequest.count(), PaperRequest.count({ where: { status: 'pending' } }), PaperRequest.count({ where: { status: 'fulfilled' } }),
    ]);
    res.json({ success: true, data: { total, pending, fulfilled } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.put('/requests/:id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const request = await PaperRequest.findByPk(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    await request.update({ status: req.body.status, adminNote: req.body.adminNote });
    res.json({ success: true, data: request });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

// ─── SINGLE PAPER (must come LAST) ───────────────────────────────────────────
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const rawId = String(req.params.id || '');
    const where: any = UUID_RE.test(rawId)
      ? { [Op.or]: [{ id: rawId }, { slug: rawId }], isActive: true }
      : { slug: rawId, isActive: true };
    const paper = await Paper.findOne({
      where,
      include: paperIncludes(),
    });
    if (!paper) return res.status(404).json({ success: false, message: 'Paper not found' });
    await paper.increment('viewCount');
    res.json({ success: true, data: shapePublicPaper(paper, (req as any).user) });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.post('/:id/download', optionalAuth, downloadLimiter, async (req, res) => {
  try {
    const rawId = String(req.params.id || '');
    const where: any = UUID_RE.test(rawId)
      ? { [Op.or]: [{ id: rawId }, { slug: rawId }], isActive: true }
      : { slug: rawId, isActive: true };
    const paper = await Paper.findOne({ where });
    if (!paper) return res.status(404).json({ success: false, message: 'Paper not found' });
    await paper.increment('downloadCount');
    res.json({ success: true, data: { downloadUrl: (paper as any).fileUrl } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.post('/:id/save', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const [bm, created] = await PaperBookmark.findOrCreate({ where: { userId, paperId: req.params.id }, defaults: { userId, paperId: req.params.id } });
    if (!created) { await bm.destroy(); return res.json({ success: true, data: { bookmarked: false } }); }
    res.json({ success: true, data: { bookmarked: true } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.post('/:id/bookmark', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const [bm, created] = await PaperBookmark.findOrCreate({ where: { userId, paperId: req.params.id }, defaults: { userId, paperId: req.params.id } });
    if (!created) { await bm.destroy(); return res.json({ success: true, data: { bookmarked: false } }); }
    res.json({ success: true, data: { bookmarked: true } });
  } catch (e: any) { res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message }); }
});

router.post('/:id/rate', authenticate, async (_req, res) => {
  res.json({ success: true, data: { rated: true } });
});

export default router;
