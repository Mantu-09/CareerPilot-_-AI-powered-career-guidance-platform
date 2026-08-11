import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import papersController from '../controllers/papers.controller';
import adminPapersController from '../controllers/admin.papers.controller';
import examController from '../controllers/exam.controller';
import * as requestsController from '../controllers/paper.requests.controller';
import { authenticateToken, requireAdmin, optionalAuth } from '../middleware/auth';

const router = Router();

import path from 'path';

// ─── File Upload Configs (type-safe, memory-only) ────────────────────────────

/** PDF upload: 10 MB max, PDF MIME type + extension required */
const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const validMime = file.mimetype === 'application/pdf';
    const validExt = path.extname(file.originalname).toLowerCase() === '.pdf';
    if (!validMime || !validExt) {
      return cb(new Error('Only PDF files are allowed (max 10 MB)'));
    }
    cb(null, true);
  },
});

/** CSV upload: 2 MB max, CSV MIME type + extension required */
const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }, // 2 MB
  fileFilter: (_req, file, cb) => {
    const validMimes = ['text/csv', 'application/csv', 'text/plain'];
    const validExt = path.extname(file.originalname).toLowerCase() === '.csv';
    if (!validMimes.includes(file.mimetype) || !validExt) {
      return cb(new Error('Only CSV files are allowed (max 2 MB)'));
    }
    cb(null, true);
  },
});

// ─── Rate Limiters ────────────────────────────────────────────────────────────

const downloadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  message: { success: false, message: 'Download limit reached. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const examStartLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: { success: false, message: 'Too many exam attempts. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── PUBLIC / OPTIONAL AUTH ───────────────────────────────────────────────────

router.get('/categories',   papersController.getCategories.bind(papersController));
router.get('/exam-types',   papersController.getExamTypes.bind(papersController));
router.get('/exam-types/:categorySlug', papersController.getExamTypes.bind(papersController));
router.get('/boards',       papersController.getBoards.bind(papersController));
router.get('/subjects',     papersController.getSubjects.bind(papersController));
router.get('/years',        papersController.getAvailableYears.bind(papersController));
router.get('/stats',        papersController.getStats.bind(papersController));
router.get('/search',       papersController.searchPapers.bind(papersController));
router.get('/featured',     papersController.getFeaturedPapers.bind(papersController));
router.get('/popular',      papersController.getPopularPapers.bind(papersController));
router.get('/trending',     papersController.getPopularPapers.bind(papersController));
router.get('/recent',       papersController.getRecentPapers.bind(papersController));

// ─── ADMIN ROUTES ─────────────────────────────────────────────────────────────

router.get('/admin/stats',
  authenticateToken, requireAdmin,
  adminPapersController.getAdminStats.bind(adminPapersController));

router.post('/upload-pdf',
  authenticateToken, requireAdmin,
  pdfUpload.single('file'),
  adminPapersController.uploadPdf.bind(adminPapersController));

router.post('/admin/papers',
  authenticateToken, requireAdmin,
  adminPapersController.createPaper.bind(adminPapersController));

router.put('/admin/papers/:id',
  authenticateToken, requireAdmin,
  adminPapersController.updatePaper.bind(adminPapersController));

router.delete('/admin/papers/:id',
  authenticateToken, requireAdmin,
  adminPapersController.deletePaper.bind(adminPapersController));

router.put('/admin/papers/:id/toggle-status',
  authenticateToken, requireAdmin,
  adminPapersController.toggleStatus.bind(adminPapersController));

// Question management — bulk route must come BEFORE /:id/questions/:qId to avoid routing collision
router.post('/admin/papers/:id/questions/bulk',
  authenticateToken, requireAdmin,
  csvUpload.single('file'),
  adminPapersController.bulkImportQuestions.bind(adminPapersController));

router.post('/admin/papers/:id/questions',
  authenticateToken, requireAdmin,
  adminPapersController.addQuestion.bind(adminPapersController));

router.put('/admin/papers/:id/questions/:qId',
  authenticateToken, requireAdmin,
  adminPapersController.updateQuestion.bind(adminPapersController));

router.delete('/admin/papers/:id/questions/:qId',
  authenticateToken, requireAdmin,
  adminPapersController.deleteQuestion.bind(adminPapersController));

// ─── EXAM ROUTES ──────────────────────────────────────────────────────────────

// History and stats BEFORE attempt/:attemptId to avoid param collision
router.get('/exam/history',
  authenticateToken,
  examController.getUserHistory.bind(examController));

router.get('/exam/stats',
  authenticateToken,
  examController.getUserStats.bind(examController));

router.post('/exam/:paperId/start',
  authenticateToken, examStartLimiter,
  examController.startExam.bind(examController));

router.get('/exam/attempt/:attemptId',
  authenticateToken,
  examController.getAttempt.bind(examController));

router.put('/exam/attempt/:attemptId/answer',
  authenticateToken,
  examController.saveAnswer.bind(examController));

router.post('/exam/attempt/:attemptId/submit',
  authenticateToken,
  examController.submitExam.bind(examController));

// Result card BEFORE /result to avoid ambiguity
router.get('/exam/attempt/:attemptId/result/card',
  authenticateToken,
  examController.generateResultCard.bind(examController));

router.get('/exam/attempt/:attemptId/result',
  authenticateToken,
  examController.getResult.bind(examController));

// ─── AUTHENTICATED STUDENT ROUTES ────────────────────────────────────────────

router.get('/bookmarks',
  authenticateToken,
  papersController.getSavedPapers.bind(papersController));

router.get('/saved',
  authenticateToken,
  papersController.getSavedPapers.bind(papersController));

// ─── SINGLE PAPER ROUTES (must be last to avoid catching /admin /exam etc.) ──

router.get('/:id',
  optionalAuth,
  papersController.getPaper.bind(papersController));

router.post('/:id/download',
  authenticateToken, downloadLimiter,
  papersController.downloadPaper.bind(papersController));

router.post('/:id/save',
  authenticateToken,
  papersController.savePaper.bind(papersController));

router.post('/:id/bookmark',
  authenticateToken,
  papersController.savePaper.bind(papersController));

router.post('/:id/rate',
  authenticateToken,
  papersController.ratePaper.bind(papersController));

// ─── Paper Requests (Student paper upvote/request system) ────────────────────
const requestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many requests. Please slow down.' },
});

router.get('/requests/list', optionalAuth, requestsController.listRequests);
router.post('/requests', requestLimiter, optionalAuth, requestsController.createRequest);
router.post('/requests/:id/upvote', optionalAuth, requestsController.toggleUpvote);
router.get('/requests/stats', authenticateToken, requireAdmin, requestsController.getRequestStats);
router.put('/requests/:id/status', authenticateToken, requireAdmin, requestsController.updateRequestStatus);

export default router;
