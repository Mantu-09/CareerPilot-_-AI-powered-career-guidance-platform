import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import dashboardController from '../controllers/dashboard.controller';

const router = Router();

// All dashboard routes require auth
router.get('/summary',           authenticate, dashboardController.getSummary.bind(dashboardController));
router.get('/streak',            authenticate, dashboardController.getStreak.bind(dashboardController));
router.get('/activity/heatmap',  authenticate, dashboardController.getActivityHeatmap.bind(dashboardController));
router.get('/subjects',          authenticate, dashboardController.getSubjectPerformance.bind(dashboardController));
router.get('/recommendations',   authenticate, dashboardController.getRecommendations.bind(dashboardController));
router.get('/score-trend',       authenticate, dashboardController.getScoreTrend.bind(dashboardController));
router.post('/activity',         authenticate, dashboardController.logActivity.bind(dashboardController));
router.post('/subjects/update',  authenticate, dashboardController.updateSubjectPerformance.bind(dashboardController));

export default router;
